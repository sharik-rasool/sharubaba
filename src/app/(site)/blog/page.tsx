import type { Metadata } from "next";
import { getPublishedBlogs } from "@/lib/blogs";
import { BlogArchiveView, BLOG_POSTS_PER_PAGE } from "@/components/blog/BlogArchiveView";

export const revalidate = 7200;

export const metadata: Metadata = {
    title: "Blog & Insights",
    description:
        "Insights on SEO, freelancing, blogging, B2B/B2C trends, ecommerce, and the latest internet happenings.",
    alternates: { canonical: "https://www.sharikrasool.com/blog" },
    openGraph: {
        title: "Blog & Insights",
        description:
            "Insights on SEO, freelancing, blogging, B2B/B2C trends, ecommerce, and the latest internet happenings.",
        url: "https://www.sharikrasool.com/blog",
        type: "website",
        images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Sharik Rasool — SEO Strategist" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Blog & Insights",
        description:
            "Insights on SEO, freelancing, blogging, B2B/B2C trends, ecommerce, and the latest internet happenings.",
        images: ["/opengraph-image"],
    },
};

export default async function BlogPage() {
    const allPosts = await getPublishedBlogs();
    const totalPages = Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE);
    const posts = allPosts.slice(0, BLOG_POSTS_PER_PAGE);

    return (
        <BlogArchiveView
            posts={posts}
            currentPage={1}
            totalPages={totalPages}
            hasAnyPosts={allPosts.length > 0}
        />
    );
}
