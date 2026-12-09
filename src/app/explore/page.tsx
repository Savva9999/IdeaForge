import { ExplorePage } from "@/features/projects/ExplorePage";

interface ExploreRouteProps {
  searchParams: {
    category?: string;
  };
}

export default function Page({ searchParams }: ExploreRouteProps) {
  return (
    <ExplorePage
      initialCategory={searchParams.category ?? ""}
    />
  );
}