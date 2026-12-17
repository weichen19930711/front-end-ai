import Carousel from "../components/Carousel";

export default function About() {
  return (
    <div className="mx-auto flex max-w-4xl flex-1 flex-col justify-center px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">About</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        This project is a modern React frontend starter built with the best
        tools in the ecosystem.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
              {feature.icon}
            </div>
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
      <Carousel autoPlay interval={3000} slidesToShow={3}>
        <div className="h-64 bg-red-200 flex items-center justify-center">
          Slide 1
        </div>
        <div className="h-64 bg-blue-200 flex items-center justify-center">
          Slide 2
        </div>
        <div className="h-64 bg-green-200 flex items-center justify-center">
          Slide 3
        </div>
        <div className="h-64 bg-yellow-200 flex items-center justify-center">
          Slide 4
        </div>
        <div className="h-64 bg-purple-200 flex items-center justify-center">
          Slide 5
        </div>
        <div className="h-64 bg-pink-200 flex items-center justify-center">
          Slide 6
        </div>
      </Carousel>
    </div>
  );
}

const features = [
  {
    title: "React 18",
    description:
      "Built on React 18 with concurrent features and automatic batching for smooth user experiences.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    title: "Tailwind CSS",
    description:
      "Utility-first CSS framework for rapidly building custom designs without leaving your HTML.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    title: "Radix UI",
    description:
      "Unstyled, accessible React primitives that give you full control over styling and behavior.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    ),
  },
];
