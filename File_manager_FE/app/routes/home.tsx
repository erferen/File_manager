import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "File Manager App" },
    { name: "description", content: "Welcome to the File Manager!" },
  ];
}

export default function Home() {
  return <Welcome />;
}
