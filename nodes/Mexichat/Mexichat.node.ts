import {
  NodeConnectionTypes,
  type INodeType,
  type INodeTypeDescription,
  type ILoadOptionsFunctions,
  type INodePropertyOptions,
} from 'n8n-workflow';

import { contactDescription } from './resources/contact';
import { messageDescription } from './resources/message';
import { flowDescription } from './resources/flow';

export class Mexichat implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'MexiChat',
    name: 'mexichat',
    icon: {
  		light: 'file:mexichat.svg',
        dark: 'file:mexichat.dark.svg',
    },
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter.operation + ": " + $parameter.resource}}',
    description: 'Manage contacts, messages and automated flows',
    defaults: {
      name: 'MexiChat',
    },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [
      {
        name: 'mexichatApi',
        required: true,
      },
    ],
    requestDefaults: {
      baseURL: 'https://api.mexichat.tech/v1/integrations',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    },
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Contact',
            value: 'contact',
          },
          {
            name: 'Flow',
            value: 'flow',
          },
          {
            name: 'Message',
            value: 'message',
          },
        ],
        default: 'contact',
      },
      ...contactDescription,
      ...flowDescription,
      ...messageDescription,
    ],
  };

  methods = {
    loadOptions: {
      async getTags(
        this: ILoadOptionsFunctions,
      ): Promise<INodePropertyOptions[]> {
        const tags = (await this.helpers.httpRequestWithAuthentication.call(
          this,
          'mexichatApi',
          {
            method: 'GET',
            url: 'https://api.mexichat.tech/v1/integrations/tags',
            json: true,
          },
        )) as Array<{ id: string; name: string }>;

        return tags.map((tag) => ({
          name: tag.name,
          value: tag.id,
        }));
      },

      async getFlows(
        this: ILoadOptionsFunctions,
      ): Promise<INodePropertyOptions[]> {
        const flows = (await this.helpers.httpRequestWithAuthentication.call(
          this,
          'mexichatApi',
          {
            method: 'GET',
            url: 'https://api.mexichat.tech/v1/integrations/flows',
            json: true,
          },
        )) as Array<{ id: string; name: string }>;

        return flows.map((flow) => ({
          name: flow.name,
          value: flow.id,
        }));
      },
    },
  };
}