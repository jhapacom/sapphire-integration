import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRnDAI } from "@/hooks/useRnDAI";
import { rndKeys, useIdeaEvaluations, useInvalidateRnD } from "@/hooks/useRnDData";
import { saveIdeaEvaluation } from "@/lib/rnd-data.functions";
import {
  Lightbulb,
  Brain,
  Target,
  TrendingUp,
  Shield,
  Users,
  Zap,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Sparkles,
  Plus
} from "lucide-react";

export const AIIdeaScorer = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [currentAnalysis, setCurrentAnalysis] = useState<string | null>(null);
  const { isLoading, evaluateIdea } = useRnDAI();
  const { data: evaluations = [], isLoading: historyLoading } = useIdeaEvaluations();
  const saveEvaluation = useServerFn(saveIdeaEvaluation);
  const invalidate = useInvalidateRnD();

  const categories = [
    { id: "ai", label: "AI/ML", color: "violet" },
    { id: "uiux", label: "UI/UX", color: "pink" },
    { id: "devtools", label: "DevTools", color: "blue" },
    { id: "automation", label: "Automation", color: "emerald" },
    { id: "security", label: "Security", color: "orange" },
    { id: "infrastructure", label: "Infrastructure", color: "cyan" },
  ];

  const handleEvaluate = async () => {
    if (title.trim().length < 2 || description.trim().length < 5) {
      toast.error("Add a title and a description before evaluating");
      return;
    }

    const response = await evaluateIdea(title.trim(), description.trim(), category || "General");
    if (!response) return;
    try {
      await saveEvaluation({
        data: {
          title: title.trim(),
          description: description.trim(),
          category: category || "General",
          scores: {},
          ai_analysis: response,
        },
      });
      setCurrentAnalysis(response);
      setTitle("");
      setDescription("");
      setCategory("");
      await invalidate(["rnd", "idea-evaluations"]);
      toast.success("AI evaluation saved");
    } catch (error) {
      toast.error("Could not save this evaluation", {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-yellow-600/30 to-amber-600/30 border border-yellow-500/30">
            <Lightbulb className="w-8 h-8 text-yellow-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-amber-400 bg-clip-text text-transparent">
              AI Idea Scoring Engine
            </h2>
            <p className="text-slate-400 text-sm">Multi-dimensional AI evaluation for R&D ideas</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left - Submit New Idea */}
        <div className="xl:col-span-5">
          <Card className="bg-slate-900/50 border-violet-500/20 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-violet-400" />
              Submit Idea for AI Evaluation
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Idea Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a descriptive title..."
                  className="bg-slate-800/50 border-slate-700"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Button
                      key={cat.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setCategory(cat.id)}
                      className={`${
                        category === cat.id
                          ? `bg-${cat.color}-500/20 border-${cat.color}-500/50 text-${cat.color}-400`
                          : "border-slate-700 text-slate-400"
                      }`}
                    >
                      {cat.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Description</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your idea in detail. Include the problem it solves, target users, and proposed approach..."
                  className="bg-slate-800/50 border-slate-700 min-h-[150px]"
                />
              </div>

              <Button
                onClick={handleEvaluate}
                disabled={isLoading || !title || !description}
                className="w-full bg-gradient-to-r from-violet-600 to-cyan-600"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Evaluate with AI
                  </>
                )}
              </Button>
            </div>

            {/* Score Metrics Legend */}
            <div className="mt-6 pt-4 border-t border-slate-700">
              <p className="text-xs text-slate-500 mb-3">Evaluation Metrics:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-400">
                  <Sparkles className="w-3 h-3 text-violet-400" />
                  <span>Innovation</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Target className="w-3 h-3 text-blue-400" />
                  <span>Feasibility</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span>Market Potential</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Zap className="w-3 h-3 text-amber-400" />
                  <span>Resource Efficiency</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Users className="w-3 h-3 text-pink-400" />
                  <span>Strategic Fit</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right - Results */}
        <div className="xl:col-span-7">
          {currentAnalysis && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="bg-slate-900/50 border-violet-500/20 p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-violet-400" />
                  Latest Analysis
                </h3>

                {currentAnalysis && (
                  <ScrollArea className="h-[300px]">
                    <Card className="bg-slate-800/50 border-slate-700 p-4">
                      <p className="text-sm text-slate-200 whitespace-pre-wrap">{currentAnalysis}</p>
                    </Card>
                  </ScrollArea>
                )}
              </Card>
            </motion.div>
          )}

          {/* Previous Evaluations */}
          <Card className="bg-slate-900/50 border-violet-500/20 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Evaluation History</h3>
            
            {historyLoading ? (
              <div className="text-center py-8 text-slate-500">Loading saved evaluations…</div>
            ) : evaluations.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>No ideas evaluated yet. Submit your first idea!</p>
              </div>
            ) : (
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {evaluations.map((idea, idx) => (
                    <motion.div
                      key={idea.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="bg-slate-800/50 border-slate-700 p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-white">{idea.title}</h4>
                            <p className="text-xs text-slate-500 mt-1">
                              {idea.category} • {new Date(idea.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Badge variant="outline">Saved</Badge>
                        </div>
                        <ScrollArea className="mt-3 max-h-40">
                          <p className="text-sm whitespace-pre-wrap text-slate-300">{idea.ai_analysis}</p>
                        </ScrollArea>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
