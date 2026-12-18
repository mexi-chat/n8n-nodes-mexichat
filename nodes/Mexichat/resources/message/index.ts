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

export const messageDescription: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['message'],
      },
    },
    options: [
      {
        name: 'Send Text',
        value: 'send',
        action: 'Send a text message',
        description: 'Queue a text message for a contact',
        routing: {
          request: {
            method: 'POST',
            url: '/messages/send',
          },
          send: {
            preSend: [removeEmptyRequestId],
          },
        },
      },
    ],
    default: 'send',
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
        resource: ['message'],
        operation: ['send'],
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
    displayName: 'Message',
    name: 'text',
    type: 'string',
    typeOptions: {
      rows: 4,
    },
    required: true,
    default: '',
    description: 'Send only to contacts who have agreed to receive messages',
    displayOptions: {
      show: {
        resource: ['message'],
        operation: ['send'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'text',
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
        resource: ['message'],
        operation: ['send'],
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