"""
Reinforcement Learning Adaptive Engine (RL-AE)
Dynamically scales game difficulty, incantation complexity, enemy resistance,
and dynamic rewards based on continuous player performance evaluation.
"""
from typing import Dict, Any, List

class RLAdaptiveEngine:
    def __init__(self):
        self.tiers = ["NOVICE", "APPRENTICE", "ADEPT", "ARCHMAGE"]

    def evaluate_performance(
        self,
        history: List[float],
        current_accuracy: float,
        response_time_sec: float = 2.0
    ) -> Dict[str, Any]:
        """
        Reinforcement Learning policy evaluator updating difficulty state and reward parameters.
        """
        # Calculate trailing average accuracy
        all_scores = history + [current_accuracy]
        avg_acc = sum(all_scores) / max(len(all_scores), 1)

        # Calculate streak of high performance (>=80%)
        streak = 0
        for s in reversed(all_scores):
            if s >= 80.0:
                streak += 1
            else:
                break

        # RL Policy State Decision
        if avg_acc >= 88.0 and streak >= 3:
            tier = "ARCHMAGE"
            multiplier = 2.5
            enemy_hp_mult = 1.8
            incantation_complexity = "Full Runic Sentences (e.g. 「光よ、我が剣となりて闇を祓え」)"
        elif avg_acc >= 75.0:
            tier = "ADEPT"
            multiplier = 1.8
            enemy_hp_mult = 1.4
            incantation_complexity = "Compound Incantations (e.g. 「光を放ち、闇を打ち払え」)"
        elif avg_acc >= 55.0:
            tier = "APPRENTICE"
            multiplier = 1.3
            enemy_hp_mult = 1.1
            incantation_complexity = "Dual Word Spell (e.g. 「光を放て」)"
        else:
            tier = "NOVICE"
            multiplier = 1.0
            enemy_hp_mult = 0.8
            incantation_complexity = "Single Core Word (e.g. 「ひかり」 / 「はなて」)"

        return {
            "current_tier": tier,
            "reward_multiplier": multiplier,
            "enemy_hp_multiplier": enemy_hp_mult,
            "incantation_complexity": incantation_complexity,
            "performance_streak": streak,
            "trailing_accuracy_avg": round(avg_acc, 1)
        }

rl_adaptive_engine = RLAdaptiveEngine()
