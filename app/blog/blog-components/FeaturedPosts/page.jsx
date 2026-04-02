"use client";
import Link from "next/link";
import Image from "next/image";
import styles from "./featured.module.css";

export default function FeaturedPosts({ articles = [] }) {
    if (!articles || articles.length === 0) {
        return (
            <section className={styles["featured-posts"]}>
                <h2>FEATURED POSTS</h2>
                <p>No featured posts available.</p>
            </section>
        );
    }

    return (
        <section className={styles["featured-posts"]}>
            <h2>FEATURED POSTS</h2>
            <div className={styles["featured-grid"]}>
                {articles.map((post) => (
                    <div className={styles["featured-item"]} key={post.id}>
                        {post.image && (
                            <Image
                                height={200}
                                width={300}
                                src={post.image}
                                alt={post.title}
                            />
                        )}
                        <div className={styles["featured-content"]}>
                            <h3>{post.title}</h3>
                            <p>{post.excerpt}</p>
                            <Link href={`/blog/${post.slug}`} className={styles["read-btn"]}>
                                Read More
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
