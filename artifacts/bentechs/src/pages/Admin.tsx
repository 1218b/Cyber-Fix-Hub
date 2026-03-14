import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit2, Trash2, Plus, GripVertical, X, Image as ImageIcon, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useListPosts,
  useCreatePost,
  useUpdatePost,
  useDeletePost,
  useListCategories,
  type Post,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface TutorialStep {
  title: string;
  explanation: string;
  image: string;
}

const postSchema = z.object({
  title: z.string().min(3, "Title required"),
  excerpt: z.string().min(5, "Excerpt required"),
  content: z.string().default(""),
  categoryId: z.coerce.number().min(1, "Select category"),
  tags: z.string().optional(),
  featuredImage: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

type PostFormValues = z.infer<typeof postSchema>;

const emptyStep = (): TutorialStep => ({ title: "", explanation: "", image: "" });

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: postsData, isLoading: isLoadingPosts } = useListPosts();
  const { data: categoriesData } = useListCategories();

  const createMutation = useCreatePost();
  const updateMutation = useUpdatePost();
  const deleteMutation = useDeletePost();

  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [steps, setSteps] = useState<TutorialStep[]>([emptyStep()]);
  const [collapsedSteps, setCollapsedSteps] = useState<Set<number>>(new Set());

  const { register, handleSubmit, reset, formState: { errors } } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { title: "", excerpt: "", content: "", categoryId: 0, tags: "", featuredImage: "", featured: false, published: true },
  });

  const addStep = () => {
    setSteps((prev) => [...prev, emptyStep()]);
  };

  const removeStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index));
    setCollapsedSteps((prev) => {
      const next = new Set(prev);
      next.delete(index);
      return next;
    });
  };

  const updateStep = (index: number, field: keyof TutorialStep, value: string) => {
    setSteps((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const moveStep = (index: number, direction: "up" | "down") => {
    const newSteps = [...steps];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= newSteps.length) return;
    [newSteps[index], newSteps[target]] = [newSteps[target], newSteps[index]];
    setSteps(newSteps);
  };

  const toggleCollapse = (index: number) => {
    setCollapsedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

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
      published: post.published,
    });
    try {
      const parsed = JSON.parse(post.steps || "[]");
      setSteps(Array.isArray(parsed) && parsed.length > 0 ? parsed : [emptyStep()]);
    } catch {
      setSteps([emptyStep()]);
    }
    setCollapsedSteps(new Set());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingPost(null);
    setSteps([emptyStep()]);
    setCollapsedSteps(new Set());
    reset({ title: "", excerpt: "", content: "", categoryId: 0, tags: "", featuredImage: "", featured: false, published: true });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this post?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast({ title: "Post deleted" });
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      } catch {
        toast({ title: "Failed to delete", variant: "destructive" });
      }
    }
  };

  const onSubmit = async (data: PostFormValues) => {
    const validSteps = steps.filter((s) => s.title.trim() || s.explanation.trim());
    const stepsJson = JSON.stringify(validSteps);

    try {
      if (editingPost) {
        await updateMutation.mutateAsync({ id: editingPost.id, data: { ...data, steps: stepsJson } });
        toast({ title: "Post updated successfully" });
      } else {
        await createMutation.mutateAsync({ data: { ...data, steps: stepsJson } });
        toast({ title: "Post created successfully" });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      handleCancelEdit();
    } catch {
      toast({ title: "Operation failed", variant: "destructive" });
    }
  };

  const inputCls = "w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Admin Dashboard</h1>

        {/* Form */}
        <div className="bg-card border border-border rounded-xl p-6 md:p-8 mb-12 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
            <Plus className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display font-semibold">
              {editingPost ? "Edit Post" : "Create New Post"}
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* Title + Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <input {...register("title")} className={inputCls} placeholder="Post title" />
                {errors.title && <p className="text-destructive text-xs">{errors.title.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Category</label>
                <select {...register("categoryId")} className={inputCls}>
                  <option value="0" disabled>Select category</option>
                  {categoriesData?.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-destructive text-xs">{errors.categoryId.message}</p>}
              </div>
            </div>

            {/* Excerpt */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Excerpt <span className="text-muted-foreground font-normal">(shown on post cards)</span></label>
              <textarea {...register("excerpt")} className={`${inputCls} h-20 resize-none`} placeholder="Short description of the tutorial..." />
              {errors.excerpt && <p className="text-destructive text-xs">{errors.excerpt.message}</p>}
            </div>

            {/* Tutorial Steps */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-semibold text-foreground">Tutorial Steps</label>
                  <p className="text-xs text-muted-foreground mt-0.5">Each step has a title, explanation, and an optional screenshot URL.</p>
                </div>
                <span className="text-xs text-muted-foreground bg-muted/40 px-2 py-1 rounded">{steps.length} step{steps.length !== 1 ? "s" : ""}</span>
              </div>

              <div className="space-y-3">
                {steps.map((step, index) => {
                  const isCollapsed = collapsedSteps.has(index);
                  return (
                    <div key={index} className="border border-border rounded-lg overflow-hidden">
                      {/* Step header */}
                      <div
                        className="flex items-center gap-2 px-4 py-3 bg-muted/20 cursor-pointer select-none"
                        onClick={() => toggleCollapse(index)}
                      >
                        <GripVertical className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                        <div className="w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
                          <span className="text-primary text-[10px] font-bold">{index + 1}</span>
                        </div>
                        <span className="flex-1 text-sm font-medium text-foreground truncate">
                          {step.title || `Step ${index + 1}`}
                        </span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(index, "up"); }} disabled={index === 0} className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); moveStep(index, "down"); }} disabled={index === steps.length - 1} className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors">
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); removeStep(index); }} className="p-1 text-muted-foreground hover:text-destructive transition-colors ml-1">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Step body */}
                      {!isCollapsed && (
                        <div className="p-4 space-y-3 border-t border-border bg-card">
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Step Title</label>
                            <input
                              value={step.title}
                              onChange={(e) => updateStep(index, "title", e.target.value)}
                              className={inputCls}
                              placeholder={`e.g. Step ${index + 1}: Open Windows Settings`}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Explanation</label>
                            <textarea
                              value={step.explanation}
                              onChange={(e) => updateStep(index, "explanation", e.target.value)}
                              className={`${inputCls} h-24 resize-none`}
                              placeholder="Describe exactly what the reader should do in this step..."
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5" /> Screenshot URL <span className="text-muted-foreground/50 font-normal normal-case">(optional)</span>
                            </label>
                            <input
                              value={step.image}
                              onChange={(e) => updateStep(index, "image", e.target.value)}
                              className={inputCls}
                              placeholder="https://..."
                            />
                            {step.image && (
                              <div className="mt-2 rounded overflow-hidden border border-border aspect-video max-h-40 bg-muted/30">
                                <img src={step.image} alt="step preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addStep}
                className="w-full py-2.5 border border-dashed border-border rounded-lg text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Step
              </button>
            </div>

            {/* Tags + Featured Image */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Tags <span className="text-muted-foreground font-normal">(comma separated)</span></label>
                <input {...register("tags")} className={inputCls} placeholder="windows, speed, performance" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Featured Image URL</label>
                <input {...register("featuredImage")} className={inputCls} placeholder="https://..." />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("published")} className="w-4 h-4 rounded border-border bg-background" />
                <span className="text-sm font-medium">Published</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("featured")} className="w-4 h-4 rounded border-border bg-background" />
                <span className="text-sm font-medium">Featured</span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              {editingPost && (
                <button type="button" onClick={handleCancelEdit} className="px-4 py-2 text-sm font-medium border border-border rounded-md hover:bg-muted/50 transition-colors">
                  Cancel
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

        {/* Posts table */}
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
                  <th className="px-6 py-3 font-medium">Steps</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoadingPosts ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading posts...</td></tr>
                ) : postsData?.posts.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No posts found.</td></tr>
                ) : (
                  postsData?.posts.map((post) => {
                    let stepCount = 0;
                    try { stepCount = JSON.parse(post.steps || "[]").length; } catch {}
                    return (
                      <tr key={post.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4 font-medium text-foreground">{post.title}</td>
                        <td className="px-6 py-4 text-muted-foreground">{post.categoryName}</td>
                        <td className="px-6 py-4 text-muted-foreground">{stepCount} step{stepCount !== 1 ? "s" : ""}</td>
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
                            <button onClick={() => handleEdit(post)} className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(post.id)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
