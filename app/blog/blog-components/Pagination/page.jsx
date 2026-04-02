"use client";
import Link from "next/link";
import styles from "./pagination.module.css";

export default function Pagination({ currentPage, totalPages }) {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return (
        <div className={styles.pagination}>
            {currentPage > 1 && (
                <Link href={`?page=${currentPage - 1}`} className={styles["page-btn"]}>
                    Prev
                </Link>
            )}

            {pages.map((page) => (
                <Link
                    key={page}
                    href={`?page=${page}`}
                    className={`${styles["page-btn"]} ${page === currentPage ? styles.active : ""}`}
                >
                    {page}
                </Link>
            ))}

            {currentPage < totalPages && (
                <Link href={`?page=${currentPage + 1}`} className={styles["page-btn"]}>
                    Next
                </Link>
            )}
        </div>
    );
}
