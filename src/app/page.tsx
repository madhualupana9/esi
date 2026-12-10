import Landing from "@/components/landing/Landing";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <Landing />
    </SmoothScrollProvider>
  );
}
