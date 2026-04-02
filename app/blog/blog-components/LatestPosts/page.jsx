"use client";
import Link from "next/link";
import Image from "next/image";
import styles from "./latest.module.css";

export default function LatestPosts({ articles = [] }) {
    if (!articles || articles.length === 0) {
        return (
            <section className={styles["latest-posts"]}>
                <h2>LATEST POSTS</h2>
                <p>No posts available.</p>
            </section>
        );
    }

    return (
        <section className={styles["latest-posts"]}>
            <h2>LATEST POSTS</h2>
            <div className={styles.slider}>
                {articles.map((post) => (
                    <div className={styles.slide} key={post.id}>
                        {post.image && (
                            <Image
                                height={150}
                                width={300}
                                src={post.image}
                                alt={post.title}
                            />
                        )}
                        <div className={styles["slide-content"]}>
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
