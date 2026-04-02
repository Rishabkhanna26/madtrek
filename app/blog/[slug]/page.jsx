import { getArticleBySlug } from '../../home-components/sqdata/getData';
import './singleblog.css';
import Image from "next/image";

export async function generateMetadata({ params }) {
    const p = await params;
    const article = await getArticleBySlug(p.slug);
    return {
        title: article ? `${article.title} | Travel Articles` : 'Article Not Found',
    };
}

export default async function SingleArticle({ params }) {
    const p = await params;
    const article = await getArticleBySlug(p.slug);
    if (!article) {
        return <div className="not-found">Article not found.</div>;
    }

    return (
        <div className="single-article-container">
            <div className="article-header">
                <span className="article-date">Posted on {article.date} by {article.author}</span>
                <h1 className="article-title">{article.title}</h1>
                
            </div>

            {article.image && (
                <div className="article-image-wrapper">
                    <Image 
                        height={300}
                        width={450}
                         src={article.image} 
                         alt={article.title} 
                         className="article-main-image" />
                </div>
            )}

            <div
                className="article-content"
                dangerouslySetInnerHTML={{ __html: article.content }}
            ></div>
        </div>
    );
}

