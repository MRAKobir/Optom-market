import { notFound } from "next/navigation";

// Any unknown address gets the site's own "not found" page, with the menu.
export default function Missing() {
  notFound();
}
