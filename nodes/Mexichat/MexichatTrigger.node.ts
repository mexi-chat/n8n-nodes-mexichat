import {
  NodeConnectionTypes,
  NodeOperationError,
  type IDataObject,
  type INodeExecutionData,
  type INodeType,
  type INodeTypeDescription,
  type IPollFunctions,
} from 'n8n-workflow';

type MexichatEvent = IDataObject & {
  id: string;
  createdAt?: string;
  completedAt?: string;
};

const events = {
  newContact: {
    path: 'contacts/new',
    timestamp: 'createdAt',
  },
  newMessage: {
    path: 'messages/inbound',
    timestamp: 'createdAt',
  },
  completedFlow: {
    path: 'flows/completed',
    timestamp: 'completedAt',
  },
} as const;

export class MexichatTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'MexiChat Trigger',
    name: 'mexichatTrigger',
    icon: {
      light: 'file:mexichat.svg',
      dark: 'file:mexichat.dark.svg',
    },
    group: ['trigger'],
    version: 1,
    subtitle: '={{$parameter.event}}',
    description: 'Triggers when a new event occurs',
    defaults: {
      name: 'MexiChat Trigger',
    },
    inputs: [],
    outputs: [NodeConnectionTypes.Main],
    polling: true,
    credentials: [
      {
        name: 'mexichatApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Event',
        name: 'event',
        type: 'options',
        options: [
          {
            name: 'Flow Completed',
            value: 'completedFlow',
            description: 'Triggers when a flow run is completed',
          },
          {
            name: 'New Contact',
            value: 'newContact',
            description: 'Triggers when a new contact is created',
          },
          {
            name: 'New Incoming Message',
            value: 'newMessage',
            description: 'Triggers when a new message is received',
          },
        ],
        default: 'newContact',
      },
      {
        displayName: 'Additional Options',
        name: 'additionalOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
          show: {
            event: ['completedFlow'],
          },
        },
        options: [
          {
            displayName: 'Output Variable Names',
            name: 'outputVariables',
            type: 'string',
            default: '',
            description: 'Comma-separated variable names to include in completed flow results',
          },
        ],
      },
    ],
  };

  async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
    const event = this.getNodeParameter('event') as keyof typeof events;
    const configuration = events[event];

    const additionalOptions = event === 'completedFlow'
        ? (this.getNodeParameter('additionalOptions', {}) as IDataObject)
        : {};

    const outputVariables = String(additionalOptions.outputVariables ?? '').trim();

    const response = (await this.helpers.httpRequestWithAuthentication.call(
        this,
        'mexichatApi',
        {
          method: 'GET',
          url: `https://api.mexichat.tech/v1/integrations/${configuration.path}`,
          json: true,
          ...(outputVariables ? { qs: { outputVariables } } : {}),
        },
    )) as MexichatEvent[];

    if (!Array.isArray(response)) {
      throw new NodeOperationError(
          this.getNode(),
          'Expected an array of events from the API',
      );
    }

    const records = response.map((record) => {
      const timestamp = Date.parse(
          String(record[configuration.timestamp]),
      );

      if (!record.id || !Number.isFinite(timestamp)) {
        throw new NodeOperationError(
            this.getNode(),
            'An event contains an invalid ID or timestamp',
        );
      }

      return {
        record,
        timestamp,
      };
    });

    records.sort((a, b) => a.timestamp - b.timestamp);

    if (this.getMode() === 'manual') {
      const latest = records.at(-1);

      return latest
          ? [this.helpers.returnJsonArray([latest.record])]
          : null;
    }

    const staticData = this.getWorkflowStaticData('node');
    const timestampKey = `${event}Timestamp`;
    const idsKey = `${event}Ids`;

    const previousTimestamp = staticData[timestampKey];

    const latestTimestamp = records.length
        ? records[records.length - 1].timestamp
        : 0;

    if (typeof previousTimestamp !== 'number') {
      staticData[timestampKey] = latestTimestamp;

      staticData[idsKey] = records
          .filter((item) => item.timestamp === latestTimestamp)
          .map((item) => item.record.id);

      return null;
    }

    const previousIds = new Set(
        Array.isArray(staticData[idsKey])
            ? (staticData[idsKey] as string[])
            : [],
    );

    const newRecords = records.filter(
        ({ record, timestamp }) =>
            timestamp > previousTimestamp ||
            (timestamp === previousTimestamp &&
                !previousIds.has(record.id)),
    );

    if (!newRecords.length) {
      return null;
    }

    const currentTimestamp = Math.max(
        previousTimestamp,
        latestTimestamp,
    );

    const currentIds = new Set(
        currentTimestamp === previousTimestamp ? previousIds : [],
    );

    for (const { record, timestamp } of records) {
      if (timestamp === currentTimestamp) {
        currentIds.add(record.id);
      }
    }

    staticData[timestampKey] = currentTimestamp;
    staticData[idsKey] = [...currentIds];

    return [
      this.helpers.returnJsonArray(
          newRecords.map((item) => item.record),
      ),
    ];
  }
}