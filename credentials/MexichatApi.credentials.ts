import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class MexichatApi implements ICredentialType {
  name = 'mexichatApi';

  displayName = 'MexiChat API';

  icon: ICredentialType['icon'] = {
    light: 'file:mexichat.png',
    dark: 'file:mexichat.png',
  }

  documentationUrl =
    'https://github.com/mexi-chat/n8n-nodes-mexichat#credentials';

  properties: INodeProperties[] = [
    {
      displayName: 'Workspace API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      required: true,
      default: '',
      description: 'Generate an API key in Settings → Integrations in your Pro workspace',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: 'https://api.mexichat.tech',
      url: '/v1/integrations/me',
      method: 'GET',
    },
  };
}