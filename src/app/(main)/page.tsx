"use client";

import { useContext, useEffect, useState, useMemo } from "react";
import PostComposer from "@/components/feed/post-composer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PostCard from "@/components/feed/post-card";
import PollCard from "@/components/feed/poll-card";
import { PostContext } from "@/contexts/PostContext";
import { Post, Poll } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

type ContentItem = (Post & { type: "post" }) | (Poll & { type: "poll" });

export default function HomePage() {
  const { posts, polls, searchQuery, loading } = useContext(PostContext);

  const content = useMemo(() => {
    const formattedPolls: ContentItem[] = polls.map((poll) => ({
      ...poll,
      type: "poll" as const,
    }));

    const formattedPosts: ContentItem[] = posts.map((post) => ({
      ...post,
      type: "post" as const,
    }));

    const combinedContent = [...formattedPosts, ...formattedPolls];

    return combinedContent.filter(
      (item) =>
        item.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.type === "post" &&
          "content" in item &&
          item.content.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [posts, polls, searchQuery]);

  const trendingContent = useMemo(() => {
    return [...content].sort((a, b) => {
      const engagementA =
        a.type === "post"
          ? (Array.isArray(a.likes) ? a.likes.length : 0) + a.comments.length
          : a.totalVotes;
      const engagementB =
        b.type === "post"
          ? (Array.isArray(b.likes) ? b.likes.length : 0) + b.comments.length
          : b.totalVotes;
      return engagementB - engagementA;
    });
  }, [content]);

  const newestContent = useMemo(() => {
    return [...content].sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return dateB.getTime() - dateA.getTime();
    });
  }, [content]);

  const pollsOnly = useMemo(() => {
    return content.filter((item) => item.type === "poll") as (Poll & {
      type: "poll";
    })[];
  }, [content]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PostComposer />

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : (
        <Tabs defaultValue="newest" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="trending">Trending</TabsTrigger>
            <TabsTrigger value="newest">Newest</TabsTrigger>
            <TabsTrigger value="polls">Polls Only</TabsTrigger>
          </TabsList>
          <TabsContent value="trending" className="space-y-6 mt-6">
            {trendingContent.length > 0 ? (
              trendingContent.map((item) =>
                item.type === "poll" ? (
                  <PollCard key={item.id} poll={item} />
                ) : (
                  <PostCard key={item.id} post={item} />
                )
              )
            ) : (
              <p className="text-center text-muted-foreground">
                No results found.
              </p>
            )}
          </TabsContent>
          <TabsContent value="newest" className="space-y-6 mt-6">
            {newestContent.length > 0 ? (
              newestContent.map((item) =>
                item.type === "poll" ? (
                  <PollCard key={item.id} poll={item} />
                ) : (
                  <PostCard key={item.id} post={item} />
                )
              )
            ) : (
              <p className="text-center text-muted-foreground">
                No results found.
              </p>
            )}
          </TabsContent>
          <TabsContent value="polls" className="space-y-6 mt-6">
            {pollsOnly.length > 0 ? (
              pollsOnly.map((poll) => <PollCard key={poll.id} poll={poll} />)
            ) : (
              <p className="text-center text-muted-foreground">
                No results found.
              </p>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
