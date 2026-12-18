import type {
  INodeProperties,
  IHttpRequestOptions,
} from 'n8n-workflow';

async function removeEmptyRequestId(
  requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  const body = requestOptions.body;

  if (body && typeof body === 'object' && 'requestId' in body) {
    const { requestId, ...remainingBody } = body;

    if (!requestId) {
      requestOptions.body = remainingBody;
    }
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
            preSend: [removeEmptyRequestId],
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
];