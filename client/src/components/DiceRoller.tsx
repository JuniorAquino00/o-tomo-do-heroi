import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

interface DiceRollerProps {
  campaignId: string;
  characterId?: string;
}

const DICE_TYPES = ["d4", "d6", "d8", "d10", "d12", "d20"];

export default function DiceRoller({ campaignId, characterId }: DiceRollerProps) {
  const [rolling, setRolling] = useState(false);
  const [lastRoll, setLastRoll] = useState<{ type: string; result: number } | null>(null);

  const rollMutation = trpc.extended.dice.roll.useMutation({
    onSuccess: (data) => {
      const result = parseInt(data.result);
      setLastRoll({ type: data.diceType, result });
      setRolling(false);
      toast.success(`Você rolou ${data.diceType}: ${result}!`);
    },
  });

  const handleRoll = (diceType: string) => {
    setRolling(true);
    rollMutation.mutate({
      campaignId,
      characterId,
      diceType,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          🎲 Dados
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {DICE_TYPES.map((dice) => (
            <Button
              key={dice}
              variant="outline"
              size="sm"
              onClick={() => handleRoll(dice)}
              disabled={rolling}
              className="relative overflow-hidden"
            >
              <span className={rolling ? "animate-bounce" : ""}>{dice}</span>
            </Button>
          ))}
        </div>
        
        {lastRoll && (
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <div className="text-3xl font-bold animate-pulse">
              {lastRoll.result}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {lastRoll.type}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

