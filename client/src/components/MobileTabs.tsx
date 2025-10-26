import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, User, Dices, Package, BookOpen } from "lucide-react";
import CharacterSheet from "./CharacterSheet";
import DiceRoller from "./DiceRoller";
import Inventory from "./Inventory";
import Journal from "./Journal";

interface MobileTabsProps {
  character: any;
  campaignId: string;
  chatContent: React.ReactNode;
}

export default function MobileTabs({ character, campaignId, chatContent }: MobileTabsProps) {
  return (
    <Tabs defaultValue="chat" className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="chat" className="flex flex-col gap-1 text-xs">
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Chat</span>
        </TabsTrigger>
        <TabsTrigger value="character" className="flex flex-col gap-1 text-xs">
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">Ficha</span>
        </TabsTrigger>
        <TabsTrigger value="dice" className="flex flex-col gap-1 text-xs">
          <Dices className="h-4 w-4" />
          <span className="hidden sm:inline">Dados</span>
        </TabsTrigger>
        <TabsTrigger value="inventory" className="flex flex-col gap-1 text-xs">
          <Package className="h-4 w-4" />
          <span className="hidden sm:inline">Itens</span>
        </TabsTrigger>
        <TabsTrigger value="journal" className="flex flex-col gap-1 text-xs">
          <BookOpen className="h-4 w-4" />
          <span className="hidden sm:inline">Diário</span>
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="chat" className="mt-4">
        {chatContent}
      </TabsContent>
      
      <TabsContent value="character" className="mt-4">
        <CharacterSheet character={character} />
      </TabsContent>
      
      <TabsContent value="dice" className="mt-4">
        <DiceRoller campaignId={campaignId} characterId={character?.id} />
      </TabsContent>
      
      <TabsContent value="inventory" className="mt-4">
        {character && <Inventory characterId={character.id} />}
      </TabsContent>
      
      <TabsContent value="journal" className="mt-4">
        <Journal campaignId={campaignId} />
      </TabsContent>
    </Tabs>
  );
}

