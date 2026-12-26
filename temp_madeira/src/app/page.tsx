import Shell from "@/components/twin/Shell";
import { TwinProvider } from "@/components/twin/store";
import { VoiceProvider } from "@/components/voice/VoiceProvider";

export default function Page() {
  return (
    <TwinProvider>
      <VoiceProvider>
        <Shell />
      </VoiceProvider>
    </TwinProvider>
  );
}
