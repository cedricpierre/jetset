import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, text } from './controls.js'

export const overlay = {
  ContextMenu: define(
    'ContextMenu(items)',
    'Show a menu of contextual actions.',
    {
      label: text('Duplicate'),
      disabled: flag(),
    },
    ({ label, disabled }) =>
      new UI.ContextMenu([
        {
          label,
          disabled,
        },
        {
          label: 'Archive',
        },
      ]),
    'The current component opens via a details trigger rather than a right-click handler.',
  ),
  Drawer: define(
    'Drawer(content, { side, open })',
    'Reveal an edge-aligned panel.',
    {
      side: choice('right', ['left', 'right']),
      open: flag(false),
      content: text('Drawer content'),
    },
    ({ content, open, side }) =>
      new Box([
        new UI.Button('Open drawer').on('click', () => {
          open.value = true
        }),
        new UI.Drawer(
          [
            new UI.Heading('Drawer', 3),
            new UI.Paragraph(content),
            new UI.Button('Close').on('click', () => {
              open.value = false
            }),
          ],
          {
            side,
            open,
          },
        ),
      ]),
  ),
  DropdownMenu: define(
    'DropdownMenu(label, items?, { placement, onSelect })',
    'Reveal a list of actions from a trigger.',
    {
      label: text('Actions'),
      placement: choice('bottom-start', ['bottom-start', 'bottom-end', 'top-start', 'top-end']),
      disabled: flag(),
    },
    ({ label, placement, disabled }) =>
      new UI.DropdownMenu(
        label,
        [
          {
            label: 'Edit',
          },
          {
            label: 'Duplicate',
            disabled,
          },
        ],
        {
          placement,
        },
      ),
  ),
  Modal: define(
    'Modal(content, { label, title, description, closeLabel, onClose })',
    'An accessible native dialog surface.',
    {
      title: text('Confirm changes'),
      description: text('Review the details before continuing.'),
      content: text('Your changes will be saved.'),
    },
    ({ content, ...options }) => {
      const modal = new UI.Modal(
        [new UI.Paragraph(content), new UI.Button('Close').on('click', () => modal.close())],
        options,
      )
      return new Box([new UI.Button('Open modal').on('click', () => modal.showModal()), modal])
    },
    'Open or close after mounting using showModal() and close().',
  ),
  Popover: define(
    'Popover(label, content, { placement, open, onToggle })',
    'Reveal additional content from a trigger.',
    {
      label: text('More information'),
      content: text('A popover can contain any Jetset content.'),
      placement: choice('bottom', ['bottom', 'inline']),
      open: flag(false),
    },
    ({ label, content, ...options }) => new UI.Popover(label, new UI.Paragraph(content), options),
  ),
  Slideover: define(
    'Slideover(content, options)',
    'A drawer-style panel for supplementary content.',
    {
      side: choice('right', ['left', 'right']),
      open: flag(false),
      content: text('Additional information'),
    },
    ({ content, open, side }) =>
      new Box([
        new UI.Button('Open slideover').on('click', () => {
          open.value = true
        }),
        new UI.Slideover(
          [
            new UI.Heading('Details', 3),
            new UI.Paragraph(content),
            new UI.Button('Close').on('click', () => {
              open.value = false
            }),
          ],
          {
            side,
            open,
          },
        ),
      ]),
  ),
  Toast: define(
    'Toast(title, description?)',
    'Display a short status message.',
    {
      title: text('Changes saved'),
      description: text('Your preferences have been updated.'),
    },
    ({ title, description }) =>
      new UI.Toast(title, description).style({
        position: 'relative',
        bottom: 'auto',
        right: 'auto',
      }),
    'This renders a status surface; timed dismissal and queues belong to the caller.',
  ),
  Tooltip: define(
    'Tooltip(content, label, { placement })',
    'Show a short explanation on hover or focus.',
    {
      content: text('Hover or focus me'),
      label: text('Additional information'),
      placement: choice('top', ['top', 'bottom']),
    },
    ({ content, label, placement }) =>
      new UI.Tooltip(
        new UI.Button(content, {
          variant: 'outline',
        }),
        label,
        {
          placement,
        },
      ),
  ),
}
