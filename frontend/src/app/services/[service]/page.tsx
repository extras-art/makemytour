import React from "react";
import { redirect } from "next/navigation";
import ServiceDemoLanding from "@/features/services/ServiceDemoLanding";

export default async function ServiceLandingPage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service } = await params;

  if (service === "flights") {
    redirect("/");
  }
  if (service === "hotels") {
    redirect("/hotels");
  }

  return <ServiceDemoLanding serviceSlug={service} />;
}
