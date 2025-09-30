"use client"

import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export default function ExamplePage() {
  return (
    <div className="p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Domain Apps - Example Page</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            This page is rendered from the <code>sm-workos-domain-apps</code> submodule.
          </p>
          <p className="mb-4">
            It's using shared components like Card and Button from the <code>sm-workos-shared-ui</code>{" "}
            submodule.
          </p>
          <Button onClick={() => alert("Button clicked!")}>Click Me</Button>
        </CardContent>
      </Card>
    </div>
  )
} 