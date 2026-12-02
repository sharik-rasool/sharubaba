import { MetadataRoute } from "next";
import { getPublishedBlogs } from "@/lib/blogs";
import { toolsData } from "@/lib/tools-data";

const BASE_URL = "https://www.sharikrasool.com";

export const revalidate = 7200;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const posts = await getPublishedBlogs();

    const staticPages: MetadataRoute.Sitemap = [
        { url: BASE_URL,                    lastModified: new Date(), changeFrequency: "weekly",  priority: 1.0 },
        { url: `${BASE_URL}/about`,         lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${BASE_URL}/projects`,      lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${BASE_URL}/blog`,          lastModified: new Date(), changeFrequency: "weekly",  priority: 0.9 },
        { url: `${BASE_URL}/contact`,       lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
        { url: `${BASE_URL}/tools`,         lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
        { url: `${BASE_URL}/seo-audit`,     lastModified: new Date(), changeFrequency: "weekly",  priority: 0.9 },
        { url: `${BASE_URL}/link-builder-uk`,   lastModified: new Date(), changeFrequency: "weekly",  priority: 0.85 },
        { url: `${BASE_URL}/seo-specialist-uk`, lastModified: new Date(), changeFrequency: "weekly",  priority: 0.85 },
        { url: `${BASE_URL}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3 },
        { url: `${BASE_URL}/terms`,          lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3 },
        { url: `${BASE_URL}/refund-policy`,  lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3 },
    ];

    const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly",
        priority: 0.7,
    }));

    const toolPages: MetadataRoute.Sitemap = toolsData.map((tool) => ({
        url: `${BASE_URL}/tools/${tool.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
    }));

    return [...staticPages, ...blogPages, ...toolPages];
}
