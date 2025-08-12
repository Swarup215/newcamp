
'use client';

import React, { createContext, useState, ReactNode, useEffect, useContext } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, getDocs, query, orderBy, setDoc, deleteDoc, updateDoc, arrayUnion, arrayRemove, runTransaction, addDoc, where, onSnapshot } from 'firebase/firestore';
import { AuthContext } from '@/contexts/AuthContext';
import type { Post, Comment, Poll, Notification } from '@/lib/types';

interface PostContextType {
  posts: Post[];
  polls: Poll[];
  loading: boolean;
  addPost: (post: Omit<Post, 'id' | 'createdAt' | 'user' | 'likes' | 'likedByUser' | 'comments'>) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  addComment: (postId: string, commentText: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  addPoll: (poll: Omit<Poll, 'id' | 'createdAt' | 'user' | 'totalVotes' | 'options'> & { options: string[] }) => Promise<void>;
  voteOnPoll: (pollId: string, optionId: string) => Promise<void>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
}

export const PostContext = createContext<PostContextType>({
  posts: [],
  polls: [],
  loading: true,
  addPost: async () => {},
  deletePost: async () => {},
  toggleLike: async () => {},
  addComment: async () => {},
  deleteComment: async () => {},
  addPoll: async () => {},
  voteOnPoll: async () => {},
  searchQuery: '',
  setSearchQuery: () => {},
});

const PLACEHOLDER_USER_NAMES = ["John Smith", "Fatima Al-Fassi", "Alex Johnson", "Maria Garcia", "Swarup", "Priya Sharma"];


export const PostProvider = ({ children }: { children: ReactNode }) => {
  const { user: currentUser, isAuthenticated } = useContext(AuthContext);
  const [posts, setPosts] = useState<Post[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPosts = async () => {
    if (!isAuthenticated) return;
    try {
      const postsQuery = query(
        collection(db, 'posts'),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(postsQuery, (snapshot) => {
        const postsData = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;
          const likes = Array.isArray(data.likes) ? data.likes : [];
          return {
            id: docSnap.id,
            ...data,
            likedByUser: currentUser ? likes.includes(currentUser.id) : false,
            likes,
          } as Post;
        });
        setPosts(postsData);
      });
    } catch (error) {
      console.error("Error fetching posts: ", error);
    }
  };

  const fetchPolls = async () => {
    if (!isAuthenticated) return;
    try {
      const pollsQuery = query(
        collection(db, 'polls'),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(pollsQuery, (snapshot) => {
        const pollsData = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as any;
          const totalVotes = data.options.reduce((acc: number, option: any) => acc + option.votes, 0);
          const votedOption = data.options.find((opt: any) => opt.voters && opt.voters.includes(currentUser?.id));

          return {
            id: docSnap.id,
            ...data,
            totalVotes,
            votedOptionId: votedOption ? votedOption.id : null,
          } as Poll;
        });
        setPolls(pollsData);
      });
    } catch (error) {
      console.error("Error fetching polls: ", error);
    }
  };
  
  useEffect(() => {
    setLoading(true);
    let unsubscribePosts: (() => void) | undefined;
    let unsubscribePolls: (() => void) | undefined;

    if (!isAuthenticated) {
      setPosts([]);
      setPolls([]);
      setLoading(false);
      return;
    }

    (async () => {
      unsubscribePosts = await fetchPosts();
      unsubscribePolls = await fetchPolls();
      setLoading(false);
    })();

    return () => {
      if (unsubscribePosts) unsubscribePosts();
      if (unsubscribePolls) unsubscribePolls();
    };
  }, [isAuthenticated, currentUser?.id]);

  const createNotification = async (post: Post, message: string) => {
    if (!currentUser || currentUser.id === post.user.id) return;

    const notification: Omit<Notification, 'id'> = {
      recipientId: post.user.id,
      senderId: currentUser.id,
      user: currentUser,
      message,
      postId: post.id,
      createdAt: new Date().toISOString(),
      read: false,
    };

    await addDoc(collection(db, 'notifications'), notification);
  };

  const addPost = async (postData: Omit<Post, 'id' | 'createdAt' | 'user' | 'likes' | 'likedByUser' | 'comments'>) => {
    if (!currentUser) throw new Error("User not authenticated");
    
    const newPostRef = doc(collection(db, "posts"));
    const newPost: Post = {
        id: newPostRef.id,
        ...postData,
        user: currentUser,
        createdAt: new Date().toISOString(),
        likedByUser: false,
        comments: [],
        likes: [],
    };
    
    await setDoc(newPostRef, newPost);
  };

  const deletePost = async (postId: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    setPosts(prevPosts => prevPosts.filter(p => p.id !== postId));
    await deleteDoc(doc(db, "posts", postId));
  };

  const toggleLike = async (postId: string) => {
    if (!currentUser) throw new Error("User not authenticated");

    const originalPosts = posts;
    const post = originalPosts.find(p => p.id === postId);
    if (!post) return;
    
    setPosts(prevPosts =>
      prevPosts.map(p => {
        if (p.id === postId) {
          const wasLiked = p.likedByUser;
          const newLikes = wasLiked
            ? (p.likes as string[]).filter(id => id !== currentUser.id)
            : [...(p.likes as string[]), currentUser.id];
          
          return {
            ...p,
            likedByUser: !wasLiked,
            likes: newLikes,
          };
        }
        return p;
      })
    );

    try {
        const postRef = doc(db, "posts", postId);
        if (post.likedByUser) {
             await updateDoc(postRef, { likes: arrayRemove(currentUser.id) });
        } else {
            await updateDoc(postRef, { likes: arrayUnion(currentUser.id) });
            await createNotification(post, 'liked your post.');
        }
    } catch (error) {
        console.error("Error toggling like, rolling back UI", error);
        setPosts(originalPosts);
    }
  };
  
  const addComment = async (postId: string, text: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    const newComment: Comment = {
      id: `c${Date.now()}`,
      user: currentUser,
      createdAt: new Date().toISOString(),
      text,
    };

    const postRef = doc(db, "posts", postId);
    await updateDoc(postRef, { comments: arrayUnion(newComment) });
    await createNotification(post, `commented: "${text}"`);
    await fetchPosts();

  };

  const deleteComment = async (postId: string, commentId: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    const postRef = doc(db, "posts", postId);
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const commentToDelete = post.comments.find(c => c.id === commentId);
    if (!commentToDelete) return;
    
    await updateDoc(postRef, { comments: arrayRemove(commentToDelete) });
    await fetchPosts();
  };

  const addPoll = async (pollData: Omit<Poll, 'id' | 'createdAt' | 'user' | 'totalVotes' | 'options'> & { options: string[] }) => {
    if (!currentUser) throw new Error("User not authenticated");
    const newPollRef = doc(collection(db, "polls"));
    const newPoll = {
      id: newPollRef.id,
      user: currentUser,
      createdAt: new Date().toISOString(),
      question: pollData.question,
      options: pollData.options.map((opt, index) => ({ id: `o${index + 1}`, text: opt, votes: 0, voters: [] })),
      totalVotes: 0,
    };
    await setDoc(newPollRef, newPoll);
    await fetchPolls();
  };
  
  const voteOnPoll = async (pollId: string, optionId: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    const pollRef = doc(db, "polls", pollId);

    try {
        await runTransaction(db, async (transaction) => {
            const pollDoc = await transaction.get(pollRef);
            if (!pollDoc.exists()) {
                throw "Poll does not exist!";
            }

            const pollData = pollDoc.data();
            
            const hasVoted = pollData.options.some((opt: any) => opt.voters && opt.voters.includes(currentUser.id));
            if (hasVoted) {
                return;
            }

            const newOptions = pollData.options.map((option: any) => {
                if (option.id === optionId) {
                    return { 
                        ...option, 
                        votes: option.votes + 1,
                        voters: [...(option.voters || []), currentUser.id]
                    };
                }
                return option;
            });

            transaction.update(pollRef, { options: newOptions });
        });

        await fetchPolls();
    } catch (error) {
        console.error("Error voting on poll:", error);
    }
  };

  return (
    <PostContext.Provider value={{ posts, polls, loading, addPost, addPoll, deletePost, toggleLike, addComment, deleteComment, voteOnPoll, searchQuery, setSearchQuery }}>
      {children}
    </PostContext.Provider>
  );
};
