"use client";

import * as React from "react";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { useCallback, useMemo } from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL is not set");
}

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function Providers({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider
    // appearance={{
    //   variables: {
    //     colorPrimary: "#3C82F6",
    //   },
    // }}
    >
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}

type ClerkUseAuth = () => ReturnType<typeof useAuth>;

function ConvexProviderWithClerk({
  children,
  client,
  useAuth,
}: Readonly<{
  children: React.ReactNode;
  client: ConvexReactClient;
  useAuth: ClerkUseAuth;
}>) {
  const useAuthFromClerk = useUseAuthFromClerk(useAuth);
  return (
    <ConvexProviderWithAuth client={client} useAuth={useAuthFromClerk}>
      {children}
    </ConvexProviderWithAuth>
  );
}

function useUseAuthFromClerk(useAuth: ClerkUseAuth) {
  return useMemo(
    () =>
      function useAuthFromClerk() {
        const { isLoaded, isSignedIn, getToken } = useAuth();
        const fetchAccessToken = useCallback(
          async ({ forceRefreshToken }: { forceRefreshToken?: boolean }) => {
            try {
              return await getToken({
                template: "convex",
                skipCache: forceRefreshToken,
              });
            } catch (error) {
              console.warn(error);
              return null;
            }
          },
          [getToken]
        );
        return useMemo(
          () => ({
            isLoading: !isLoaded,
            isAuthenticated: isSignedIn ?? false,
            fetchAccessToken,
          }),
          [isLoaded, isSignedIn, fetchAccessToken]
        );
      },
    [useAuth]
  );
}
