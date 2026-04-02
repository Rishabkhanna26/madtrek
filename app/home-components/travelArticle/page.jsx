import Link from 'next/link';
import './travel-article.css';
import { getArticles } from '../sqdata/getData';
import Image from 'next/image';
export default async function TravelArticles() {
  const { posts: articles } = await getArticles(3,0); // Destructure posts array

  return (
    <div className="articles-main-wrapper">
      <div className="article-inner-wrapper">
        <h2 className="travel-title">
          Travel <span className="highlight">Articles</span>
        </h2>

        <div className="articles-cards-wrapper">
          {articles.length === 0 ? (
            <p>No articles found.</p>
          ) : (
            articles.map(article => (
              <div className="article-card" key={article.id}>
                <div className="article-card-img">
                  <Image height={400} width={400}
                    src={article.image || '/images/default.jpg'}
                    alt={article.title}
                    className="article-img"
                  />
                </div>
                <div className="article-card-content">
                  <div className="article-card-heading">
                    <h6>{article.title}</h6>
                  </div>
                  <div className="article-card-para">
                    <p>{article.excerpt}</p>
                  </div>
                  <Link href={`/blog/${article.slug}`}>
                    <button className="article-class-btn">Read More</button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
