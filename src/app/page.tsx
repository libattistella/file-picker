import { FilePicker } from "@/components/filePicker";
import { Suspense } from "react";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 font-sans">
      <header className="px-4 py-2 border-b shrink-0">
        <h1 className="text-xl lg:text-2xl font-semibold">File Picker</h1>
      </header>
      <Suspense>
        <FilePicker />
      </Suspense>
    </div>
  );
}
