import type {
  IDataObject,
  INodeProperties,
  IHttpRequestOptions,
} from 'n8n-workflow';

async function prepareFlowBody(
  requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  if (requestOptions.body && typeof requestOptions.body === 'object') {
    const body = { ...requestOptions.body as IDataObject };

    if (!body.requestId) delete body.requestId;

    const value = body.variables;
    if (typeof value === 'string') body.variables = value.trim() ? JSON.parse(value) : undefined;

    if (body.variables !== undefined && (body.variables === null || typeof body.variables !== 'object' || Array.isArray(body.variables))) {
      throw new Error('Flow Variables must be a JSON object');
    }

    if (!body.variables || Object.keys(body.variables).length === 0) delete body.variables;

    requestOptions.body = body;
  }

  return requestOptions;
}

export const flowDescription: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['flow'],
      },
    },
    options: [
      {
        name: 'Start',
        value: 'start',
        action: 'Start a flow',
        description: 'Queue an active flow for a contact',
        routing: {
          request: {
            method: 'POST',
            url: '/flows/start',
          },
          send: {
            preSend: [prepareFlowBody],
          },
        },
      },
    ],
    default: 'start',
  },
  {
    displayName: 'Contact ID',
    name: 'contactId',
    type: 'string',
    required: true,
    default: '',
    description: 'The ID returned by the Find or Create Contact operation',
    displayOptions: {
      show: {
        resource: ['flow'],
        operation: ['start'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'contactId',
      },
    },
  },
  {
    displayName: 'Flow Name or ID',
    name: 'flowId',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getFlows',
    },
    required: true,
    default: '',
    description: 'Choose from the list, or specify an ID using an expression. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
    displayOptions: {
      show: {
        resource: ['flow'],
        operation: ['start'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'flowId',
      },
    },
  },
  {
    displayName: 'Request ID',
    name: 'requestId',
    type: 'string',
    default: '',
    description: 'Optional unique event identifier used to prevent duplicate requests',
    displayOptions: {
      show: {
        resource: ['flow'],
        operation: ['start'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'requestId',
      },
    },
  },
  {
    displayName: 'Flow Variables',
    name: 'variables',
    type: 'json',
    default: '',
    description: 'Optional JSON object of variable names and text values',
    displayOptions: {
      show: {
        resource: ['flow'],
        operation: ['start'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'variables',
      },
    },
  },
];
