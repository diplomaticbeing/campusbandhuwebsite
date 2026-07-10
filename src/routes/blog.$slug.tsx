import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock, Calendar, User } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { posts } from "@/data/extras";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = posts.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.post.title} — CampusBandhu` },
      { name: "description", content: loaderData.post.excerpt },
      { property: "og:title", content: loaderData.post.title },
      { property: "og:description", content: loaderData.post.excerpt },
    ] : [],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Post not found</h1>
        <Link to="/blog" className="mt-3 inline-block text-primary story-link">Back to blog</Link>
      </div>
    </div>
  ),
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();
  const related = posts.filter((p) => p.slug !== post.slug && p.category === post.category).slice(0, 3);
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <article className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-3xl">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to blog
        </Link>
        <div className="mt-6 grid place-items-center text-7xl animate-bounce-soft">{post.emoji}</div>
        <span className="mt-6 inline-block text-xs px-2.5 py-1 rounded-full bg-secondary font-semibold">{post.category}</span>
        <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight animate-fade-in-up">{post.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{post.excerpt}</p>
        <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground border-y border-border/60 py-3">
          <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {post.author}</span>
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {post.date}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {post.readTime}</span>
        </div>
        <div className="mt-8 space-y-5 leading-relaxed text-foreground/90">
          {post.body.map((p: string, i: number) => <p key={i} className="animate-fade-in-up" style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}>{p}</p>)}
        </div>
      </article>

      {related.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 max-w-5xl">
          <h2 className="text-xl font-bold mb-5">More in {post.category}</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {related.map((p) => (
              <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="rounded-2xl border border-border bg-card p-5 hover-lift">
                <div className="text-3xl">{p.emoji}</div>
                <h3 className="mt-2 font-bold leading-snug">{p.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {p.readTime}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
