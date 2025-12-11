"use client";

import { Button } from "@workspace/ui/components/button";
import { add } from "@workspace/math/add";

import { api } from "@workspace/backend/_generated/api";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import {
  OrganizationSwitcher,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";

export default function Page() {
  const testData = useQuery(api.tests.getMany);

  return (
    <div className="flex items-center justify-center min-h-svh">
      <div className="flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Web App</h1>
        <OrganizationSwitcher hidePersonal={true} />
        <Button size="sm">Button</Button>
        <p>Result: {add(2, 2)}</p>
        <p>Test Data: {testData?.map((item) => item.testField).join(", ")}</p>
        <UserButton />
      </div>
    </div>
  );
}
