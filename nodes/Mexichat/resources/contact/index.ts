import type {
  INodeProperties,
  IHttpRequestOptions,
} from 'n8n-workflow';

async function removeEmptyFields(
  requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  if (requestOptions.body) {
    const body = Object.fromEntries(
      Object.entries(requestOptions.body).filter(
        ([, value]) => value !== '' && value !== undefined,
      ),
    );

    if (typeof body.customAttributes === 'string') body.customAttributes = JSON.parse(body.customAttributes);
    if (body.customAttributes !== undefined && (body.customAttributes === null || typeof body.customAttributes !== 'object' || Array.isArray(body.customAttributes))) {
      throw new Error('Custom Contact Fields must be a JSON object');
    }

    if (body.customAttributes && Object.keys(body.customAttributes).length === 0) delete body.customAttributes;

    requestOptions.body = body;
  }

  return requestOptions;
}

export const contactDescription: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['contact'],
      },
    },
    options: [
      {
        name: 'Add Tag',
        value: 'addTag',
        action: 'Add a tag to a contact',
        description: 'Assign an existing tag to a contact',
        routing: {
          request: {
            method: 'POST',
            url: '/contacts/tag',
          },
        },
      },
      {
        name: 'Create',
        value: 'create',
        action: 'Create a contact',
        description: 'Create a contact or return an existing contact',
        routing: {
          request: {
            method: 'POST',
            url: '/contacts',
          },
          send: {
            preSend: [removeEmptyFields],
          },
        },
      },
      {
        name: 'Find',
        value: 'find',
        action: 'Find a contact',
        description: 'Find a contact by phone number',
        routing: {
          request: {
            method: 'POST',
            url: '/contacts/find',
          },
        },
      },
      {
        name: 'Update',
        value: 'update',
        action: 'Update a contact',
        description: 'Update contact details and custom fields',
        routing: {
          request: {
            method: 'PATCH',
            url: '/contacts',
          },
          send: {
            preSend: [removeEmptyFields],
          },
        },
      },
    ],
    default: 'create',
  },
  {
    displayName: 'Phone Number',
    name: 'phone',
    type: 'string',
    required: true,
    default: '',
    placeholder: '+525512345678',
    description: 'Phone number including the international country code',
    displayOptions: {
      show: {
        resource: ['contact'],
        operation: ['create', 'find'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'phone',
      },
    },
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
        resource: ['contact'],
        operation: ['update', 'addTag'],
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
    displayName: 'Name',
    name: 'name',
    type: 'string',
    default: '',
    displayOptions: {
      show: {
        resource: ['contact'],
        operation: ['create', 'update'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'name',
      },
    },
  },
  {
    displayName: 'Email',
    name: 'email',
    type: 'string',
    placeholder: 'name@example.com',
    default: '',
    displayOptions: {
      show: {
        resource: ['contact'],
        operation: ['create', 'update'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'email',
      },
    },
  },
  {
    displayName: 'Tag Name or ID',
    name: 'tagId',
    type: 'options',
    typeOptions: {
      loadOptionsMethod: 'getTags',
    },
    required: true,
    default: '',
    description: 'Choose from the list, or specify an ID using an expression. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
    displayOptions: {
      show: {
        resource: ['contact'],
        operation: ['addTag'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'tagId',
      },
    },
  },
  {
    displayName: 'Custom Contact Fields',
    name: 'customAttributes',
    type: 'json',
    default: '',
    description: 'Optional JSON object of variable names and text values',
    displayOptions: {
      show: {
        resource: ['contact'],
        operation: ['create', 'update'],
      },
    },
    routing: {
      send: {
        type: 'body',
        property: 'customAttributes',
      },
    },
  },
];
