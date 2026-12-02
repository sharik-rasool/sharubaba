import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPublishedBlogs } from "@/lib/blogs";
import { BlogArchiveView, BLOG_POSTS_PER_PAGE } from "@/components/blog/BlogArchiveView";

export const revalidate = 7200;
export const dynamicParams = true;

interface Props {
    params: Promise<{ page: string }>;
}

export async function generateStaticParams() {
    const allPosts = await getPublishedBlogs();
    const totalPages = Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE);
    const params: { page: string }[] = [];
    for (let i = 2; i <= totalPages; i++) {
        params.push({ page: String(i) });
    }
    return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { page } = await params;
    const currentPage = parseInt(page, 10);
    if (!Number.isFinite(currentPage) || currentPage < 2) {
        return { title: "Blog & Insights" };
    }

    const title = `Blog & Insights | Page ${currentPage}`;
    const description = `Page ${currentPage} of our SEO blog: insights on link building, freelancing, blogging, B2B/B2C trends, ecommerce, and the latest internet happenings.`;
    const canonical = `https://www.sharikrasool.com/blog/page/${currentPage}`;

    return {
        title,
        description,
        alternates: { canonical },
        openGraph: {
            title,
            description,
            url: canonical,
            type: "website",
            images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Sharik Rasool — SEO Strategist" }],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: ["/opengraph-image"],
        },
    };
}

export default async function BlogPaginatedPage({ params }: Props) {
    const { page } = await params;
    const currentPage = parseInt(page, 10);

    if (!Number.isFinite(currentPage) || String(currentPage) !== page || currentPage < 1) {
        notFound();
    }

    if (currentPage === 1) {
        redirect("/blog");
    }

    const allPosts = await getPublishedBlogs();
    const totalPages = Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE);

    if (currentPage > totalPages) {
        notFound();
    }

    const posts = allPosts.slice(
        (currentPage - 1) * BLOG_POSTS_PER_PAGE,
        currentPage * BLOG_POSTS_PER_PAGE
    );

    return (
        <BlogArchiveView
            posts={posts}
            currentPage={currentPage}
            totalPages={totalPages}
            hasAnyPosts={allPosts.length > 0}
        />
    );
}
