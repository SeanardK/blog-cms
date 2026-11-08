import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { ArticleView } from './ArticleView';

const html =
  '<p>Demo paragraph with a <a href="https://example.test">link</a>.</p><h2>Demo heading</h2><ul><li>One</li></ul><blockquote><p>Demo quote</p></blockquote><pre><code>demo --run</code></pre><table><thead><tr><th>Demo</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>';

const meta = {
  title: 'Posts/ArticleView',
  component: ArticleView,
  decorators: [(Story) => withRouter(<Story />)],
  args: { article: { ...demoArticle(), summary: 'Demo summary.', html } },
} satisfies Meta<typeof ArticleView>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
