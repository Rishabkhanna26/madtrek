import './blog.css';
import { getArticles } from '../home-components/sqdata/getData';
import LatestPosts from "./blog-components/LatestPosts/page";
import FeaturedPosts from "./blog-components/FeaturedPosts/page";
import Pagination from "./blog-components/Pagination/page";
import ModalPopup from '../popup/page';
// import Image from "next/image";


const POSTS_PER_PAGE = 5;

export default async function BlogPage({ searchParams }) {
    const params = await searchParams;
    const currentPage = parseInt(params?.page || "1", 10);
    const offset = (currentPage - 1) * POSTS_PER_PAGE;

    const { posts: featuredArticles, total } = await getArticles(POSTS_PER_PAGE, offset);
    const { posts: latestArticles } = await getArticles(3, 0);

    const totalPages = Math.ceil(total / POSTS_PER_PAGE);

    return (
        <main>
            <ModalPopup />
            <LatestPosts articles={latestArticles} />
            <FeaturedPosts articles={featuredArticles} />
            <Pagination currentPage={currentPage} totalPages={totalPages} />
        </main>
    );
}
