import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, text } from './controls.js'

export const chat = {
  ChatAttachment: define(
    'ChatAttachment(name, { type, onRemove })',
    'Display an attachment and its removal action.',
    {
      name: text('notes.pdf'),
      type: choice('file', ['file', 'image', 'document']),
    },
    ({ name, type }) =>
      new UI.ChatAttachment(name, {
        type,
        onRemove: () => {
          name.value = 'Removed'
        },
      }),
  ),
  ChatMessage: define(
    'ChatMessage(content, { role, name })',
    'Render a message with an author and role.',
    {
      content: text('How can I help you today?'),
      role: choice('assistant', ['assistant', 'user']),
      name: text('Jetset assistant'),
    },
    ({ content, ...options }) => new UI.ChatMessage(content, options),
  ),
  ChatMessages: define(
    'ChatMessages(messages)',
    'A scrollable conversation with live message semantics.',
    {
      response: text('The components are ready.'),
    },
    ({ response }) =>
      new UI.ChatMessages([
        new UI.ChatMessage('Can we build an interface?', {
          role: 'user',
          name: 'You',
        }),
        new UI.ChatMessage(response, {
          name: 'Assistant',
        }),
      ]),
  ),
  ChatPalette: define(
    'ChatPalette(commands, options)',
    'Display chat-related command actions.',
    {},
    () => {
      const selected = reactive('')
      return new Box([
        new UI.ChatPalette(
          [
            {
              label: 'Summarize',
            },
            {
              label: 'Explain',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(selected),
      ]).class('grid gap-3')
    },
    'Built on CommandPalette; no AI request is sent.',
  ),
  ChatPrompt: define(
    'ChatPrompt(value, { placeholder })',
    'Collect a message in a native textarea.',
    {
      value: text(''),
      placeholder: text('Ask a question…'),
    },
    ({ value, ...options }) => new UI.ChatPrompt(value, options),
  ),
  ChatPromptSubmit: define(
    'ChatPromptSubmit(onSubmit, { disabled })',
    'Trigger message submission.',
    {
      disabled: flag(),
    },
    (props) => {
      const sent = reactive(false)
      return new Box([
        new UI.ChatPromptSubmit(() => {
          sent.value = true
        }, props),
        new UI.Paragraph(() => (sent.value ? 'Submitted' : '')),
      ]).class('grid gap-3')
    },
  ),
  ChatReasoning: define(
    'ChatReasoning(content, { title, open })',
    'Display an expandable reasoning or details section supplied by the application.',
    {
      title: text('Details'),
      content: text('Checked the component inventory.'),
      open: flag(true),
    },
    ({ content, ...options }) => new UI.ChatReasoning(content, options),
  ),
  ChatShimmer: define(
    'ChatShimmer()',
    'A compact loading placeholder for a pending response.',
    {},
    () => new UI.ChatShimmer(),
  ),
  ChatTool: define(
    'ChatTool(name, content, { status })',
    'Show an application tool invocation and status.',
    {
      name: text('Search documentation'),
      content: text('Found matching components.'),
      status: choice('complete', ['pending', 'complete', 'error']),
    },
    ({ name, content, status }) =>
      new UI.ChatTool(name, content, {
        status,
      }),
  ),
}
