import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit2, Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  useListPosts, 
  useCreatePost, 
  useUpdatePost, 
  useDeletePost, 
  useListCategories,
  type Post
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const postSchema = z.object({
  title: z.string().min(3, "Title required"),
  excerpt: z.string().min(5, "Excerpt required"),
  content: z.string().min(10, "Content required"),
  categoryId: z.coerce.number().min(1, "Select category"),
  tags: z.string().optional(),
  featuredImage: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

type PostFormValues = z.infer<typeof postSchema>;

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: postsData, isLoading: isLoadingPosts } = useListPosts();
  const { data: categoriesData } = useListCategories();
  
  const createMutation = useCreatePost();
  const updateMutation = useUpdatePost();
  const deleteMutation = useDeletePost();

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "", excerpt: "", content: "", categoryId: 0, tags: "", featuredImage: "", featured: false, published: true
    }
  });

  const handleEdit = (post: Post) => {
    setEditingPost(post);
    reset({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      categoryId: post.categoryId,
      tags: post.tags || "",
      featuredImage: post.featuredImage || "",
      featured: post.featured,
      published: post.published
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingPost(null);
    reset({
      title: "", excerpt: "", content: "", categoryId: 0, tags: "", featuredImage: "", featured: false, published: true
    });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this post?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast({ title: "Post deleted" });
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      } catch (e) {
        toast({ title: "Failed to delete", variant: "destructive" });
      }
    }
  };

  const onSubmit = async (data: PostFormValues) => {
    try {
      if (editingPost) {
        await updateMutation.mutateAsync({ id: editingPost.id, data });
        toast({ title: "Post updated successfully" });
      } else {
        await createMutation.mutateAsync({ data });
        toast({ title: "Post created successfully" });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      handleCancelEdit();
    } catch (e) {
      toast({ title: "Operation failed", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">
          Admin Dashboard
        </h1>

        {/* Form Section */}
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 mb-12 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
            <Plus className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display font-semibold">
              {editingPost ? "Edit Post" : "Create New Post"}
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <input 
                  {...register("title")} 
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Post title"
                />
                {errors.title && <p className="text-destructive text-xs">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Category</label>
                <select 
                  {...register("categoryId")}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="0" disabled>Select category</option>
                  {categoriesData?.categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-destructive text-xs">{errors.categoryId.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Excerpt</label>
              <textarea 
                {...register("excerpt")} 
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm h-20 resize-none focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Short description..."
              />
              {errors.excerpt && <p className="text-destructive text-xs">{errors.excerpt.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Content (Markdown)</label>
              <textarea 
                {...register("content")} 
                className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm h-64 font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Write your post content here..."
              />
              {errors.content && <p className="text-destructive text-xs">{errors.content.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Tags (comma separated)</label>
                <input 
                  {...register("tags")} 
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="react, typescript, web"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Featured Image URL</label>
                <input 
                  {...register("featuredImage")} 
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("published")} className="w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background" />
                <span className="text-sm font-medium">Published</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("featured")} className="w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background" />
                <span className="text-sm font-medium">Featured</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              {editingPost && (
                <button type="button" onClick={handleCancelEdit} className="px-4 py-2 text-sm font-medium border border-border rounded-md hover:bg-muted/50 transition-colors">
                  Cancel Edit
                </button>
              )}
              <button 
                type="submit" 
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-6 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? "Saving..." : editingPost ? "Update Post" : "Create Post"}
              </button>
            </div>
          </form>
        </div>

        {/* List Section */}
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-display font-semibold">Existing Posts</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 border-b border-border text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">Title</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoadingPosts ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Loading posts...</td></tr>
                ) : postsData?.posts.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No posts found.</td></tr>
                ) : (
                  postsData?.posts.map((post) => (
                    <tr key={post.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">{post.title}</td>
                      <td className="px-6 py-4 text-muted-foreground">{post.categoryName}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {post.published ? (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 border border-green-500/20">LIVE</span>
                          ) : (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">DRAFT</span>
                          )}
                          {post.featured && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">FEATURED</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleEdit(post)}
                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(post.id)}
                            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
