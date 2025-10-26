import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { trpc } from "@/lib/trpc";
import { BookOpen } from "lucide-react";

interface JournalProps {
  campaignId: string;
}

export default function Journal({ campaignId }: JournalProps) {
  const { data: entries } = trpc.extended.journal.list.useQuery({ campaignId });

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Diário da Campanha
        </CardTitle>
        <CardDescription>
          {entries?.length || 0} entrada(s)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {entries && entries.length > 0 ? (
            <div className="space-y-4">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="border-l-2 border-primary pl-4 py-2"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm">{entry.title}</h4>
                    {entry.sessionNumber && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        Sessão {entry.sessionNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {entry.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(entry.createdAt!).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma entrada no diário ainda</p>
              <p className="text-xs mt-1">As aventuras serão registradas automaticamente</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

