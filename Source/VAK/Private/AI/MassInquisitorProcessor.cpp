#include "AI/MassInquisitorProcessor.h"
#include "VAK.h"
#include "MassExecutionContext.h"
#include "MassCommonFragments.h"
#include "MassMovementFragments.h"

UMassInquisitorProcessor::UMassInquisitorProcessor()
{
	bAutoRegisterWithProcessingPhases = true;
	ProcessingPhase = EMASSOptimizationPhase::PrePhysics;
}

void UMassInquisitorProcessor::ConfigureQueries()
{
	InquisitorQuery.AddRequirement<FTransformFragment>(EMassFragmentAccess::ReadWrite);
	InquisitorQuery.AddRequirement<FMassVelocityFragment>(EMassFragmentAccess::ReadWrite);
	InquisitorQuery.AddRequirement<FMassVakVitalsFragment>(EMassFragmentAccess::ReadWrite);
	InquisitorQuery.AddRequirement<FMassVakPursuitFragment>(EMassFragmentAccess::ReadWrite);
}

void UMassInquisitorProcessor::Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)
{
	InquisitorQuery.ForEachEntityChunk(EntityManager, Context, [this](FMassExecutionContext& ChunkContext)
	{
		const int32 NumEntities = ChunkContext.GetNumEntities();
		const TArrayView<FTransformFragment> Transforms = ChunkContext.GetMutableFragmentView<FTransformFragment>();
		const TArrayView<FMassVelocityFragment> Velocities = ChunkContext.GetMutableFragmentView<FMassVelocityFragment>();
		const TArrayView<FMassVakPursuitFragment> Pursuits = ChunkContext.GetMutableFragmentView<FMassVakPursuitFragment>();

		for (int32 i = 0; i < NumEntities; ++i)
		{
			FTransform& Transform = Transforms[i].GetMutableTransform();
			FVector& Velocity = Velocities[i].Value;
			FMassVakPursuitFragment& Pursuit = Pursuits[i];

			if (Pursuit.PursuitHeatLevel > 0)
			{
				// Compute vector to player target
				FVector Direction = (Pursuit.TargetPlayerLocation - Transform.GetLocation()).GetSafeNormal2D();
				Velocity = Direction * 650.0f; // High-speed pursuit
				Transform.SetRotation(Direction.ToOrientationQuat());
			}
			else
			{
				// Peaceful kingdom ambient patrol
				Velocity = FVector::ZeroVector;
			}
		}
	});
}
