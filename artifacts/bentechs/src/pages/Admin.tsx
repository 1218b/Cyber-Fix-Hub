import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Terminal, Plus, Edit2, Trash2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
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
  title: z.string().min(3, "Title must be at least 3 characters"),
  excerpt: z.string().min(10, "Excerpt is too short"),
  content: z.string().min(20, "Content must be detailed"),
  categoryId: z.coerce.number().min(1, "Select a category"),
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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      categoryId: 0,
      featuredImage: "",
      featured: false,
      published: true
    }
  });

  const openCreateModal = () => {
    setEditingPost(null);
    reset({
      title: "", excerpt: "", content: "", categoryId: 0, featuredImage: "", featured: false, published: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (post: Post) => {
    setEditingPost(post);
    reset({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      categoryId: post.categoryId,
      featuredImage: post.featuredImage || "",
      featured: post.featured,
      published: post.published
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("WARNING: Irreversible deletion of databank record. Proceed?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast({ title: "SUCCESS", description: "Record purged from system." });
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      } catch (e) {
        toast({ title: "ERROR", description: "Failed to delete record.", variant: "destructive" });
      }
    }
  };

  const onSubmit = async (data: PostFormValues) => {
    try {
      if (editingPost) {
        await updateMutation.mutateAsync({ id: editingPost.id, data });
        toast({ title: "SUCCESS", description: "Record updated successfully." });
      } else {
        await createMutation.mutateAsync({ data });
        toast({ title: "SUCCESS", description: "New record injected into databanks." });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setIsModalOpen(false);
    } catch (e) {
      toast({ title: "SYSTEM ERROR", description: "Mutation failed to execute.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 pb-6 border-b-2 border-primary/20">
          <div className="flex items-center gap-4">
            <ShieldAlert className="w-12 h-12 text-destructive animate-pulse" />
            <div>
              <h1 className="text-4xl font-display font-black text-foreground uppercase tracking-widest text-shadow-neon">
                System <span className="text-destructive">Admin</span>
              </h1>
              <p className="text-muted-foreground font-mono mt-1">Level 5 Clearance Required. Access Granted.</p>
            </div>
          </div>
          <Button onClick={openCreateModal} variant="cyan" className="gap-2">
            <Plus className="w-5 h-5" /> Initialize Protocol
          </Button>
        </div>

        {/* Data Table */}
        <div className="bg-card border border-primary/30 rounded-xl overflow-hidden box-shadow-neon">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-body">
              <thead className="bg-primary/10 border-b border-primary/30 font-display text-primary uppercase tracking-wider text-sm">
                <tr>
                  <th className="px-6 py-4">ID / Title</th>
                  <th className="px-6 py-4">Module (Category)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/10">
                {isLoadingPosts ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-secondary font-mono animate-pulse">Loading Databanks...</td></tr>
                ) : postsData?.posts.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-mono">No records present in the system.</td></tr>
                ) : (
                  postsData?.posts.map((post) => (
                    <tr key={post.id} className="hover:bg-primary/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-mono text-xs text-muted-foreground">#{post.id}</div>
                        <div className="font-bold text-foreground text-lg">{post.title}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-xs">{post.slug}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-secondary/20 text-secondary border border-secondary px-2 py-1 rounded text-xs font-bold uppercase">
                          {post.categoryName}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {post.published ? (
                            <span className="text-xs text-green-400 font-mono border border-green-500/30 px-2 py-1 bg-green-500/10">LIVE</span>
                          ) : (
                            <span className="text-xs text-destructive font-mono border border-destructive/30 px-2 py-1 bg-destructive/10">OFFLINE</span>
                          )}
                          {post.featured && (
                            <span className="text-xs text-primary font-mono border border-primary/30 px-2 py-1 bg-primary/10">FEATURED</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => openEditModal(post)} className="px-3">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(post.id)} className="px-3">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create/Edit Modal */}
        <Modal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          title={editingPost ? "Modify Protocol" : "Initialize Protocol"}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-display font-bold text-primary uppercase tracking-wider">Protocol Title</label>
              <Input {...register("title")} placeholder="Enter post title..." />
              {errors.title && <p className="text-destructive text-sm font-mono">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-display font-bold text-primary uppercase tracking-wider">Module Assignment</label>
              <select 
                {...register("categoryId")}
                className="w-full flex h-12 rounded-md border-2 border-muted bg-background/50 px-3 py-2 text-sm font-body text-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:box-shadow-neon transition-all appearance-none"
              >
                <option value="0" disabled className="bg-background">Select a category...</option>
                {categoriesData?.categories.map(cat => (
                  <option key={cat.id} value={cat.id} className="bg-background">{cat.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="text-destructive text-sm font-mono">{errors.categoryId.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-display font-bold text-primary uppercase tracking-wider">Excerpt / Summary</label>
              <Textarea {...register("excerpt")} placeholder="Brief description of the fix..." className="min-h-[80px]" />
              {errors.excerpt && <p className="text-destructive text-sm font-mono">{errors.excerpt.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-display font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4" /> Mainframe Content (Markdown)
              </label>
              <Textarea {...register("content")} placeholder="Detailed step-by-step instructions..." className="min-h-[250px] font-mono" />
              {errors.content && <p className="text-destructive text-sm font-mono">{errors.content.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-display font-bold text-primary uppercase tracking-wider">Featured Image URL</label>
              <Input {...register("featuredImage")} placeholder="https://..." />
            </div>

            <div className="flex gap-8 pt-4 border-t border-primary/20">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" {...register("published")} className="w-5 h-5 accent-primary bg-background border-primary cursor-pointer" />
                <span className="font-display font-bold uppercase tracking-wider text-foreground group-hover:text-primary transition-colors">Publish Live</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" {...register("featured")} className="w-5 h-5 accent-secondary bg-background border-secondary cursor-pointer" />
                <span className="font-display font-bold uppercase tracking-wider text-foreground group-hover:text-secondary transition-colors">Priority Feature</span>
              </label>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "EXECUTING..." : "COMMIT TO DATABANK"}
              </Button>
            </div>
          </form>
        </Modal>

      </div>
    </div>
  );
}
