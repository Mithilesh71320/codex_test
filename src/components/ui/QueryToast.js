"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/useToast";

export default function QueryToast() {
  const handledKeyRef = useRef("");
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { pushToast } = useToast();

  useEffect(() => {
    const success = searchParams.get("success");
    const error = searchParams.get("error");
    const toastKey = `${pathname}|${success || ""}|${error || ""}`;

    if (!success && !error) {
      handledKeyRef.current = "";
      return;
    }

    if (handledKeyRef.current === toastKey) {
      return;
    }

    handledKeyRef.current = toastKey;

    if (success) {
      pushToast({
        type: "success",
        title: "Success",
        message: success,
      });
    }

    if (error) {
      pushToast({
        type: "error",
        title: "Something went wrong",
        message: error,
      });
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete("success");
    params.delete("error");
    const nextUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.replace(nextUrl, { scroll: false });
  }, [pathname, pushToast, router, searchParams]);

  return null;
}
