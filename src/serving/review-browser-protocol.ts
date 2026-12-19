import { Result, Schema } from "effect";
import {
  AnnotationCommentSchema,
  AnnotationDomPathSchema,
  AnnotationRevisionSchema,
  AnnotationSelectorSchema,
  AnnotationTagSchema,
  AnnotationTextSchema,
  DraftIdentifierSchema,
  maximumDraftsPerReview,
} from "../annotation/model.js";

const strict = { onExcessProperty: "error" } as const;

export const IssueNavigationRequestSchema = Schema.Struct({
  expected_revision: Schema.optionalKey(AnnotationRevisionSchema),
});
export type IssueNavigationRequest = typeof IssueNavigationRequestSchema.Type;

export const ActivateProbeRequestSchema = Schema.Struct({
  lease: Schema.String.check(Schema.isPattern(/^[0-9a-f]{32}$/)),
});
export type ActivateProbeRequest = typeof ActivateProbeRequestSchema.Type;

// TOON cannot represent unpaired surrogates. Reject them on input without
// making existing persisted feedback unreadable through --json.
const wellFormed = Schema.makeFilter<string>((value) => value.isWellFormed(), {
  expected: "well-formed Unicode",
});

export const QueueDraftRequestSchema = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("element"),
    comment: AnnotationCommentSchema.check(wellFormed),
    revision: AnnotationRevisionSchema,
    anchor: Schema.Struct({
      selector: AnnotationSelectorSchema.check(wellFormed),
      dom_path: AnnotationDomPathSchema.check(wellFormed),
      tag: AnnotationTagSchema.check(wellFormed),
      text: Schema.optionalKey(AnnotationTextSchema.check(wellFormed)),
    }),
  }),
  Schema.Struct({
    kind: Schema.Literal("freeform"),
    comment: AnnotationCommentSchema.check(wellFormed),
    revision: AnnotationRevisionSchema,
  }),
]);
export type QueueDraftRequest = typeof QueueDraftRequestSchema.Type;

const SelectedDraftsSchema = Schema.Array(DraftIdentifierSchema).check(
  Schema.isMaxLength(maximumDraftsPerReview),
  Schema.isUnique(),
);

export const SendDraftsRequestSchema = Schema.Struct({
  drafts: SelectedDraftsSchema,
});
export type SendDraftsRequest = typeof SendDraftsRequestSchema.Type;

export const EndReviewRequestSchema = Schema.Struct({
  drafts: SelectedDraftsSchema,
  discard_remaining: Schema.Boolean,
});
export type EndReviewRequest = typeof EndReviewRequestSchema.Type;

export const decodeQueueDraftRequest = Schema.decodeUnknownResult(
  QueueDraftRequestSchema,
  strict,
);
export const decodeIssueNavigationRequest = Schema.decodeUnknownResult(
  IssueNavigationRequestSchema,
  strict,
);
export const decodeActivateProbeRequest = Schema.decodeUnknownResult(
  ActivateProbeRequestSchema,
  strict,
);
export const decodeSendDraftsRequest = Schema.decodeUnknownResult(
  SendDraftsRequestSchema,
  strict,
);
export const decodeEndReviewRequest = Schema.decodeUnknownResult(
  EndReviewRequestSchema,
  strict,
);

export function decodedOrUndefined<A>(
  result: Result.Result<A, unknown>,
): A | undefined {
  return Result.isSuccess(result) ? result.success : undefined;
}
