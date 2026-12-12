import type { ComponentProps } from "react"

// In a standalone file the three app routes share one document.
export default function Link({ href, ...props }: ComponentProps<"a">) {
  return <a {...props} href={"#" + href} />
}
