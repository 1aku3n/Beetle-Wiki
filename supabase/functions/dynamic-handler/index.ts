Deno.serve(() => {
  return new Response(
    JSON.stringify({
      service: "BEETLE WIKI",
      version: "0.7",
      status: "online"
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
});
