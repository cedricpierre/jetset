import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, text } from './controls.js'

export const page = {
  AuthForm: define(
    'AuthForm(onSubmit)',
    'A native sign-in form with email and password inputs.',
    {
      status: text(''),
    },
    ({ status }) =>
      new Box([
        new UI.AuthForm(() => {
          status.value = 'Submitted'
        }),
        new UI.Paragraph(status),
      ]).class('grid gap-3'),
    'The caller handles authentication; no account or network request is performed.',
  ),
  BlogPost: define(
    'BlogPost({ title, summary, author, date, content })',
    'Present a blog article with its metadata.',
    {
      title: text('A new way to build'),
      summary: text('An introduction to native reactive interfaces.'),
      author: text('Jetset Team'),
      date: text('January 2027'),
    },
    (props) =>
      new UI.BlogPost({
        ...props,
        content: new UI.Paragraph('Build with semantic widgets and native DOM.'),
      }),
  ),
  BlogPosts: define(
    'BlogPosts(posts)',
    'Arrange blog posts in a responsive grid.',
    {
      title: text('Inside Jetset'),
    },
    ({ title }) =>
      new UI.BlogPosts([
        new UI.BlogPost({
          title,
          summary: 'A look behind the scenes.',
          author: 'Team',
          date: 'Jan 2027',
        }),
        new UI.BlogPost({
          title: 'Getting started',
          summary: 'Your first widget.',
          author: 'Team',
          date: 'Jan 2027',
        }),
      ]),
  ),
  ChangelogVersion: define(
    'ChangelogVersion(version, date, content)',
    'Show the changes published in a release.',
    {
      version: text('v0.1.0'),
      date: text('January 2027'),
      content: text('New components and improvements.'),
    },
    ({ version, date, content }) =>
      new UI.ChangelogVersion(version, date, new UI.Paragraph(content)),
  ),
  ChangelogVersions: define(
    'ChangelogVersions(versions)',
    'List several release notes.',
    {
      version: text('v0.1.0'),
    },
    ({ version }) =>
      new UI.ChangelogVersions([
        new UI.ChangelogVersion(version, 'January 2027', 'New documentation.'),
        new UI.ChangelogVersion('v0.0.1', 'December 2026', 'Initial release.'),
      ]),
  ),
  Page: define(
    'Page(content)',
    'Compose the content of a page.',
    {
      title: text('Project settings'),
    },
    ({ title }) =>
      new UI.Page([
        new UI.PageHeader(title, 'Manage your preferences.'),
        new UI.Card('Page content'),
      ]),
  ),
  PageAnchors: define(
    'PageAnchors(items)',
    'Link to relevant sections of a page.',
    {
      label: text('Overview'),
    },
    ({ label }) =>
      new UI.PageAnchors([
        {
          label,
          href: '#/docs/components',
        },
        {
          label: 'Typography',
          href: '#/docs/typography',
        },
      ]),
  ),
  PageAside: define(
    'PageAside(content)',
    'Display supplementary page content.',
    {
      content: text('On this page'),
    },
    ({ content }) =>
      new UI.PageAside([new UI.Heading(content, 3), new UI.Paragraph('Supporting information')]),
  ),
  PageBody: define(
    'PageBody(content)',
    'Contain the readable body of a page.',
    {
      content: text('Compose a page with native Jetset widgets.'),
    },
    ({ content }) => new UI.PageBody(new UI.Paragraph(content)),
  ),
  PageCard: define(
    'PageCard(title, description, content)',
    'Present a concise page or feature card.',
    {
      title: text('Documentation'),
      description: text('Explore the component library.'),
      content: text('Read the guide'),
    },
    ({ title, description, content }) =>
      new UI.PageCard(
        new UI.Heading(title, 3),
        new UI.Paragraph(description),
        new UI.Button(content, {
          variant: 'ghost',
        }),
      ),
  ),
  PageColumns: define(
    'PageColumns(columns)',
    'Arrange content in responsive columns.',
    {
      first: text('First column'),
      second: text('Second column'),
    },
    ({ first, second }) => new UI.PageColumns([new UI.Card(first), new UI.Card(second)]),
  ),
  PageCTA: define(
    'PageCTA(title, description, action)',
    'Present a call to action inside a page.',
    {
      title: text('Ready to build?'),
      description: text('Start with a single widget.'),
      action: text('Get started'),
    },
    ({ title, description, action }) => new UI.PageCTA(title, description, new UI.Button(action)),
  ),
  PageFeature: define(
    'PageFeature(title, description, icon)',
    'Describe a product feature.',
    {
      title: text('Native by design'),
      description: text('No virtual DOM, only direct bindings.'),
      icon: choice('sparkle', ['sparkle', 'check', 'arrow']),
    },
    ({ title, description, icon }) => new UI.PageFeature(title, description, new UI.Icon(icon)),
  ),
  PageGrid: define(
    'PageGrid(content)',
    'Lay out page items in a responsive grid.',
    {
      title: text('Design'),
    },
    ({ title }) => new UI.PageGrid([new UI.Card(title), new UI.Card('Build'), new UI.Card('Ship')]),
  ),
  PageHeader: define(
    'PageHeader(title, description?, actions?)',
    'Introduce a page with a title and optional actions.',
    {
      title: text('Components'),
      description: text('Build native interfaces with Jetset.'),
    },
    ({ title, description }) =>
      new UI.PageHeader(title, description, [new UI.Button('Get started')]),
  ),
  PageHero: define(
    'PageHero(title, description, actions?)',
    'A large introductory section for an application or product.',
    {
      title: text('Build something great'),
      description: text('Native widgets, reactive interfaces, zero virtual DOM.'),
    },
    ({ title, description }) =>
      new UI.PageHero(title, description, [
        new UI.Button('Get started'),
        new UI.Button('Learn more', {
          variant: 'outline',
        }),
      ]),
  ),
  PageLinks: define(
    'PageLinks(items)',
    'List related page links.',
    {
      label: text('Component reference'),
    },
    ({ label }) =>
      new UI.PageLinks([
        {
          label,
          href: '#/docs/components',
        },
        {
          label: 'Typography',
          href: '#/docs/typography',
        },
      ]),
  ),
  PageList: define(
    'PageList(items)',
    'Render a list of page content.',
    {
      item: text('Fine-grained updates'),
    },
    ({ item }) => new UI.PageList(['Native elements', item, 'Composable widgets']),
  ),
  PageLogos: define(
    'PageLogos(names)',
    'Display partner or technology names.',
    {
      name: text('Jetset'),
    },
    ({ name }) => new UI.PageLogos([name, 'Bun', 'TypeScript']),
  ),
  PageSection: define(
    'PageSection(title, content, description?)',
    'Organize content in a titled section.',
    {
      title: text('Features'),
      description: text('Everything you need.'),
      content: text('A native component'),
    },
    ({ title, description, content }) =>
      new UI.PageSection(title, new UI.Card(content), description),
  ),
  PricingPlan: define(
    'PricingPlan(name, price, features, action)',
    'Present a pricing plan and its features.',
    {
      name: text('Pro'),
      price: text('$18 / month'),
    },
    ({ name, price }) =>
      new UI.PricingPlan(
        name,
        price,
        ['Unlimited projects', 'Team access', 'Priority support'],
        new UI.Button('Choose plan'),
      ),
  ),
  PricingPlans: define(
    'PricingPlans(plans)',
    'Compare several pricing plans.',
    {
      price: text('$18 / month'),
    },
    ({ price }) =>
      new UI.PricingPlans([
        new UI.PricingPlan(
          'Starter',
          'Free',
          ['One project'],
          new UI.Button('Start', {
            variant: 'outline',
          }),
        ),
        new UI.PricingPlan('Pro', price, ['Unlimited projects'], new UI.Button('Upgrade')),
      ]),
  ),
  PricingTable: define(
    'PricingTable(columns, rows)',
    'Compare plan features in a table.',
    {
      price: text('$18 / month'),
    },
    ({ price }) =>
      new UI.PricingTable(
        ['Feature', 'Starter', 'Pro'],
        [
          ['Price', 'Free', price],
          ['Projects', '1', 'Unlimited'],
          ['Support', 'Community', 'Priority'],
        ],
      ),
  ),
}
