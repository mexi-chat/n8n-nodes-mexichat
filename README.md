# n8n-nodes-mexichat

This is an n8n community node that lets you integrate MexiChat into your n8n workflows.

MexiChat is a customer conversation automation platform that helps businesses manage contacts, automate conversations, and build chatbot flows.

## Installation

Go to Settings → Community Nodes in your self-hosted n8n instance and install:

`n8n-nodes-mexichat`

## Credentials

1. Sign in to your MexiChat account.
2. Navigate to Settings → Integrations.
3. Select n8n and generate an API key.
4. Create a MexiChat credential in n8n.
5. Enter your API key and save the credential.

## Operations

### Contact

- Create Contact
- Find Contact
- Update Contact
- Add Tag to Contact

### Message

- Send Text Message

### Flow

- Start Flow

## Triggers

- New Contact
- New Incoming Message
- Completed Flow Run

Triggers use polling to detect new events.

## Usage examples

- Automatically assign tags to new contacts.
- Update contact information when receiving a message.
- Create contacts from external applications and start automated flows.
- Trigger follow-up workflows after a flow is completed.

Sending messages may require an active messaging channel connected to your MexiChat workspace.

## Resources

- [MexiChat](https://mexichat.tech)
- [n8n Documentation](https://docs.n8n.io)
- [GitHub Issues](https://github.com/mexi-chat/n8n-nodes-mexichat/issues)

## License

MIT

## Flow variables and custom fields

Start Flow accepts optional text-valued variables (e.g. `order_number`). Create Contact accepts custom contact fields; Update Contact merges provided fields. Completed Flow can return selected output variables by comma-separated name. Deploy the updated MexiChat API before using these features.
