#include "Subsystems/VakLanguageSubsystem.h"
#include "VAK.h"

void UVakLanguageSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);

	InitializeWordDatabase();
	InitializeVaniLevels();
	CurrentVaniLevel = 0;

	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════"));
	UE_LOG(LogVAK, Log, TEXT("  VAK LANGUAGE SUBSYSTEM — INITIALIZED"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Display Language : English"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ NPC/Vani Speech  : Telugu (తెలుగు)"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Desired Language : Japanese (日本語)"));
	UE_LOG(LogVAK, Log, TEXT("  ├─ Total Vocabulary : %d words"), AllWords.Num());
	UE_LOG(LogVAK, Log, TEXT("  ├─ Vani Levels      : %d tiers"), VaniLevels.Num());
	UE_LOG(LogVAK, Log, TEXT("  └─ Current Level    : 0 (Unawakened)"));
	UE_LOG(LogVAK, Log, TEXT("═══════════════════════════════════════════════════════"));
}

void UVakLanguageSubsystem::InitializeWordDatabase()
{
	AllWords.Empty();

	// ─── LEVEL 1: Basic Survival Words (3 words to unlock Dawn Poneglyph) ───
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("光 (ひかり)"); W.MeaningEn = TEXT("Light"); W.MeaningTe = TEXT("కాంతి");
		W.ContextHint = TEXT("Used when entering dark caves or activating luminous relics");
		W.RequiredVaniLevel = 0; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("剣 (けん)"); W.MeaningEn = TEXT("Sword"); W.MeaningTe = TEXT("కత్తి");
		W.ContextHint = TEXT("Used in combat to enhance blade attacks");
		W.RequiredVaniLevel = 0; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("火 (ひ)"); W.MeaningEn = TEXT("Fire"); W.MeaningTe = TEXT("అగ్ని");
		W.ContextHint = TEXT("Used to ignite torches and flame-based attacks");
		W.RequiredVaniLevel = 0; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("水 (みず)"); W.MeaningEn = TEXT("Water"); W.MeaningTe = TEXT("నీరు");
		W.ContextHint = TEXT("Used near rivers and water-based puzzles");
		W.RequiredVaniLevel = 0; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("風 (かぜ)"); W.MeaningEn = TEXT("Wind"); W.MeaningTe = TEXT("గాలి");
		W.ContextHint = TEXT("Used on mountain peaks and wind corridors");
		W.RequiredVaniLevel = 0; AllWords.Add(W);
	}

	// ─── LEVEL 2: Combat & Exploration Words (8 total to unlock Tempest Poneglyph) ───
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("嵐 (あらし)"); W.MeaningEn = TEXT("Storm"); W.MeaningTe = TEXT("తుఫాను");
		W.ContextHint = TEXT("Used during tempest encounters and ocean travel");
		W.RequiredVaniLevel = 1; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("声 (こえ)"); W.MeaningEn = TEXT("Voice"); W.MeaningTe = TEXT("స్వరం");
		W.ContextHint = TEXT("Used when communicating with ancient spirits and NPCs");
		W.RequiredVaniLevel = 1; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("力 (ちから)"); W.MeaningEn = TEXT("Power / Strength"); W.MeaningTe = TEXT("శక్తి");
		W.ContextHint = TEXT("Used to break barriers and heavy objects");
		W.RequiredVaniLevel = 1; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("守る (まもる)"); W.MeaningEn = TEXT("Protect"); W.MeaningTe = TEXT("రక్షించు");
		W.ContextHint = TEXT("Used to create shield barriers around allies");
		W.RequiredVaniLevel = 1; AllWords.Add(W);
	}

	// ─── LEVEL 3: Advanced — Poneglyph Inscription Phrases (12 total to unlock Shadow Poneglyph) ───
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("闇 (やみ)"); W.MeaningEn = TEXT("Darkness"); W.MeaningTe = TEXT("చీకటి");
		W.ContextHint = TEXT("Used in Void Wasteland and Shadow Ruler confrontation");
		W.RequiredVaniLevel = 2; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("真実 (しんじつ)"); W.MeaningEn = TEXT("Truth"); W.MeaningTe = TEXT("సత్యం");
		W.ContextHint = TEXT("Used when reading the final Poneglyph revelation");
		W.RequiredVaniLevel = 2; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("目覚め (めざめ)"); W.MeaningEn = TEXT("Awakening"); W.MeaningTe = TEXT("మేల్కొలుపు");
		W.ContextHint = TEXT("Used during the hero's ultimate transformation");
		W.RequiredVaniLevel = 2; AllWords.Add(W);
	}
	{
		FVakJapaneseWord W;
		W.WordJa = TEXT("放て (はなて)"); W.MeaningEn = TEXT("Release / Unleash"); W.MeaningTe = TEXT("విడుదల చేయు");
		W.ContextHint = TEXT("Final Poneglyph decryption command — 光を放て");
		W.RequiredVaniLevel = 2; AllWords.Add(W);
	}

	UE_LOG(LogVAK, Log, TEXT("[VakLanguageSubsystem] Loaded %d Japanese vocabulary words."), AllWords.Num());
}

void UVakLanguageSubsystem::InitializeVaniLevels()
{
	VaniLevels.Empty();

	// Level 0 — Starting state, no Poneglyphs visible
	{
		FVakVaniLevel L;
		L.Level = 0;
		L.TitleEn = TEXT("Unawakened");
		L.TitleTe = TEXT("మేల్కొనలేదు");
		L.WordsRequired = 0;
		// No Poneglyphs visible at Level 0
		VaniLevels.Add(L);
	}

	// Level 1 — Dawn Poneglyph becomes visible (5 words unlocked)
	{
		FVakVaniLevel L;
		L.Level = 1;
		L.TitleEn = TEXT("Novice Speaker");
		L.TitleTe = TEXT("ప్రాథమిక వాక్");
		L.WordsRequired = 3;
		L.PoneglyphsUnlocked.Add(TEXT("DAWN"));
		VaniLevels.Add(L);
	}

	// Level 2 — Tempest Poneglyph becomes visible (8 words unlocked)
	{
		FVakVaniLevel L;
		L.Level = 2;
		L.TitleEn = TEXT("Storm Caller");
		L.TitleTe = TEXT("తుఫాను పిలుపు");
		L.WordsRequired = 7;
		L.PoneglyphsUnlocked.Add(TEXT("DAWN"));
		L.PoneglyphsUnlocked.Add(TEXT("TEMPEST"));
		VaniLevels.Add(L);
	}

	// Level 3 — Shadow Poneglyph becomes visible (12 words unlocked)
	{
		FVakVaniLevel L;
		L.Level = 3;
		L.TitleEn = TEXT("Voice of the Cosmos");
		L.TitleTe = TEXT("బ్రహ్మాండ వాణి");
		L.WordsRequired = 10;
		L.PoneglyphsUnlocked.Add(TEXT("DAWN"));
		L.PoneglyphsUnlocked.Add(TEXT("TEMPEST"));
		L.PoneglyphsUnlocked.Add(TEXT("VOID"));
		VaniLevels.Add(L);
	}
}

bool UVakLanguageSubsystem::UnlockWord(const FString& WordJa)
{
	for (FVakJapaneseWord& Word : AllWords)
	{
		if (Word.WordJa == WordJa && !Word.bUnlocked)
		{
			Word.bUnlocked = true;
			UE_LOG(LogVAK, Log, TEXT("★ [VakLanguage] WORD UNLOCKED: %s (%s / %s)"),
				*Word.WordJa, *Word.MeaningEn, *Word.MeaningTe);

			OnWordUnlocked.Broadcast(Word);
			RecalculateVaniLevel();
			return true;
		}
	}
	return false;
}

void UVakLanguageSubsystem::RecordCorrectUsage(const FString& WordJa)
{
	for (FVakJapaneseWord& Word : AllWords)
	{
		if (Word.WordJa == WordJa && Word.bUnlocked)
		{
			Word.CorrectUsageCount++;
			UE_LOG(LogVAK, Log, TEXT("[VakLanguage] Correct usage: %s (x%d)"), *Word.WordJa, Word.CorrectUsageCount);
			return;
		}
	}
}

bool UVakLanguageSubsystem::IsWordUnlocked(const FString& WordJa) const
{
	for (const FVakJapaneseWord& Word : AllWords)
	{
		if (Word.WordJa == WordJa)
		{
			return Word.bUnlocked;
		}
	}
	return false;
}

TArray<FVakJapaneseWord> UVakLanguageSubsystem::GetUnlockedWords() const
{
	TArray<FVakJapaneseWord> Result;
	for (const FVakJapaneseWord& Word : AllWords)
	{
		if (Word.bUnlocked)
		{
			Result.Add(Word);
		}
	}
	return Result;
}

int32 UVakLanguageSubsystem::GetUnlockedWordCount() const
{
	int32 Count = 0;
	for (const FVakJapaneseWord& Word : AllWords)
	{
		if (Word.bUnlocked) Count++;
	}
	return Count;
}

bool UVakLanguageSubsystem::IsPoneglyphVisibleForCurrentLevel(FName PoneglyphID) const
{
	if (CurrentVaniLevel >= 0 && CurrentVaniLevel < VaniLevels.Num())
	{
		return VaniLevels[CurrentVaniLevel].PoneglyphsUnlocked.Contains(PoneglyphID);
	}
	return false;
}

TArray<FName> UVakLanguageSubsystem::GetVisiblePoneglyphIDs() const
{
	if (CurrentVaniLevel >= 0 && CurrentVaniLevel < VaniLevels.Num())
	{
		return VaniLevels[CurrentVaniLevel].PoneglyphsUnlocked;
	}
	return TArray<FName>();
}

void UVakLanguageSubsystem::RecalculateVaniLevel()
{
	int32 UnlockedCount = GetUnlockedWordCount();
	int32 PreviousLevel = CurrentVaniLevel;

	// Find the highest level whose word requirement is met
	for (int32 i = VaniLevels.Num() - 1; i >= 0; i--)
	{
		if (UnlockedCount >= VaniLevels[i].WordsRequired)
		{
			CurrentVaniLevel = VaniLevels[i].Level;
			break;
		}
	}

	if (CurrentVaniLevel > PreviousLevel)
	{
		const FVakVaniLevel& NewLevel = VaniLevels[CurrentVaniLevel];
		UE_LOG(LogVAK, Warning, TEXT("═══════════════════════════════════════════════════════"));
		UE_LOG(LogVAK, Warning, TEXT("  ★ VANI LEVEL UP! Level %d: %s (%s)"), 
			CurrentVaniLevel, *NewLevel.TitleEn, *NewLevel.TitleTe);
		UE_LOG(LogVAK, Warning, TEXT("  ├─ Words Unlocked: %d / %d"), UnlockedCount, AllWords.Num());
		UE_LOG(LogVAK, Warning, TEXT("  └─ Poneglyphs Now Visible: %d"), NewLevel.PoneglyphsUnlocked.Num());
		UE_LOG(LogVAK, Warning, TEXT("═══════════════════════════════════════════════════════"));

		OnVaniLevelUp.Broadcast(CurrentVaniLevel, NewLevel.TitleEn);
	}
}
