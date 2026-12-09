"use client";

import { useLazyGetBlogDataQuery } from "@/redux/api/postsApi";
import { notFound, useParams } from "next/navigation";
import { useEffect } from "react";
import { RightBar } from "./components/right-bar";
import { Content } from "./components/content";
import { SingleBlogLoader } from "./components/single-blog-loader";
import { BlogOtpGate } from "./components/blog-otp-gate";
import { BLOG_ACCESS_STORAGE_KEY } from "@/redux/api/postsApi";

function paramsToSegmentArray(
  raw: string | string[] | undefined,
): string[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string" && raw.length > 0) return [raw];
  return [];
}

export default function Page() {
  const params = useParams();

  const [trigger, { data: blogContent, isLoading, isError, isUninitialized }] =
    useLazyGetBlogDataQuery();

  const blogData = blogContent?.response?.blog;
  const relatedBlogs = blogContent?.response?.relatedBlogs;

  const paramArray = paramsToSegmentArray(
    params.params as string | string[] | undefined,
  );
  const slug = paramArray.join("/");

  if (paramArray.length === 0 || !slug.trim()) {
    notFound();
  }

  const apiSlug = `/${slug}/`;

  useEffect(() => {
    trigger({ slug: apiSlug });
  }, [trigger, apiSlug]);

  useEffect(() => {
    if (isUninitialized || isLoading) return;
    // The API returns 200 with a null body (not a 4xx) when the slug has no
    // matching post, so isError alone never fires for a missing blog.
    if (isError || !blogData) {
      notFound();
    }
  }, [isUninitialized, isLoading, isError, blogData]);

  // Server strips the body of masked posts until a valid OTP session exists.
  const isLocked = !!blogData?.is_masked && !blogData?.content;

  useEffect(() => {
    // A rejected/expired token must not linger and get re-sent.
    if (isLocked) window.sessionStorage.removeItem(BLOG_ACCESS_STORAGE_KEY);
  }, [isLocked]);

  return (
    <div className="flex min-h-screen w-full rounded-xl relative gap-10 px-[10px] md:px-[50px] ">
      {!blogData && <SingleBlogLoader />}

      {!isLoading && blogData && (
        <Content
          blogData={blogData}
          lockedFooter={
            isLocked ? (
              <BlogOtpGate
                slug={apiSlug}
                onVerified={() => trigger({ slug: apiSlug })}
              />
            ) : undefined
          }
        />
      )}

      {!isLoading && blogData && <RightBar relatedBlogs={relatedBlogs} />}
    </div>
  );
}
