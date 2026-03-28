import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {BlogArticlePage} from './BlogArticlePage';

const mockArticle = {
  title: 'A better blog article',
  publishedAt: '2024-01-15T00:00:00.000Z',
  contentHtml:
    '<p>Body copy</p><iframe src="https://www.youtube.com/embed/example"></iframe><figure class="editorial"><img src="/inline.jpg" alt="Inline"></figure>',
  excerptHtml: '<p><strong>Lead:</strong> Rich excerpt</p>',
  image: {
    altText: 'Original alt text',
    url: '/hero.jpg',
    width: 1200,
    height: 800,
  },
  authorV2: {name: 'Shaun Example'},
  tags: ['Events', 'Launches'],
};

const mockLoaderData = {
  article: mockArticle,
  articleMetafields: {
    subtitle: 'A concise subtitle',
    heroImageCaption: 'Photo by the studio team',
    authorBio: 'Shaun writes about launches and collaborations.',
    readingTimeMinutes: 6,
  },
};

vi.mock('react-router', async () => {
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');

  return {
    ...actual,
    useLoaderData: () => mockLoaderData,
  };
});

vi.mock('@shopify/hydrogen', () => ({
  Image: ({data, alt, ...props}: {data?: {url?: string}; alt?: string}) => (
    <img src={data?.url ?? ''} alt={alt ?? ''} {...props} />
  ),
}));

describe('BlogArticlePage', () => {
  it('renders article metadata and metafield-backed content but NOT excerpt', () => {
    render(
      <MemoryRouter>
        <BlogArticlePage categoryPath="/general" />
      </MemoryRouter>,
    );

    expect(screen.getByText('A concise subtitle')).toBeInTheDocument();
    expect(screen.getByText('A better blog article')).toBeInTheDocument();
    expect(screen.getByText('6 min read')).toBeInTheDocument();
    expect(screen.getByText('Photo by the studio team')).toBeInTheDocument();

    // Excerpt not rendered on article pages (only listing cards)
    expect(screen.queryByText('Lead:')).not.toBeInTheDocument();
    expect(screen.queryByText('Rich excerpt')).not.toBeInTheDocument();

    // Unused metafields not rendered
    expect(screen.queryByText('By Shaun Example')).not.toBeInTheDocument();
    expect(screen.queryByText('Events')).not.toBeInTheDocument();
    expect(screen.queryByText('Launches')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Shaun writes about launches and collaborations.'),
    ).not.toBeInTheDocument();
  });

  it('normalizes rich content embeds and links back to the category page', () => {
    const {container} = render(
      <MemoryRouter>
        <BlogArticlePage categoryPath="/general" />
      </MemoryRouter>,
    );

    expect(
      container.querySelector('.blog-video-wrapper iframe'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('figure.blog-figure.editorial'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {name: /back to all articles/i}),
    ).toHaveAttribute('href', '/general');
  });

  it('renders bullet and numbered lists with proper structure', () => {
    const originalContent = mockLoaderData.article.contentHtml;

    try {
      mockLoaderData.article.contentHtml = `
        <p>Intro paragraph.</p>
        <ul><li>First bullet</li><li>Second bullet</li></ul>
        <ol><li>First numbered</li><li>Second numbered</li></ol>
        <p>Conclusion.</p>
      `.trim();

      const {container} = render(
        <MemoryRouter>
          <BlogArticlePage categoryPath="/general" />
        </MemoryRouter>,
      );

      const blogArticle = container.querySelector('.blog-article');
      expect(blogArticle).toBeInTheDocument();
      expect(blogArticle?.querySelector('ul')).toBeInTheDocument();
      expect(blogArticle?.querySelector('ol')).toBeInTheDocument();
      expect(blogArticle?.querySelectorAll('ul li')).toHaveLength(2);
      expect(blogArticle?.querySelectorAll('ol li')).toHaveLength(2);
      expect(screen.getByText('First bullet')).toBeInTheDocument();
      expect(screen.getByText('Second numbered')).toBeInTheDocument();
    } finally {
      mockLoaderData.article.contentHtml = originalContent;
    }
  });
});
