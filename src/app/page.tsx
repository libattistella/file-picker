import { FilePicker } from "@/components/filePicker";
import { Suspense } from "react";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 font-sans">
      <Suspense>
        <FilePicker />
      </Suspense>
    </div>
  );
}
