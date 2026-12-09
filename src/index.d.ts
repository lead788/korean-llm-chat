export interface ApickOptions {
	/** 에이픽 인증키. 생략하면 APICK_API_KEY 환경변수를 씁니다. */
	apiKey?: string;
	/** true 이면 요금이 차감되지 않는 고정 응답(/test)으로 호출합니다. */
	test?: boolean;
	baseUrl?: string;
	timeoutMs?: number;
}
export interface PollOptions extends ApickOptions { intervalMs?: number; waitTimeoutMs?: number; format?: "pdf" | "json"; }
export interface ApickResponse<T = Record<string, unknown>> {
	data: T;
	api: { success: boolean; cost: number; ms?: number; pl_id?: number };
}
export interface ApickPdfResult { status: number; contentType: string; buffer: Buffer; }
export interface ApickWaiting { status: 202; waiting: true; retryAfter: number | null; data: unknown; api?: unknown; }
export class ApickError extends Error {
	status: number;
	code: string | null;
	response: unknown;
}

export interface ChatInput {
	/** 모델 id (llm_models Tool로 조회 가능, 예: openai/gpt-oss-120b) */
	model: string;
	/** OpenAI 형식 [{role, content}] 배열. role 은 'system'|'user'|'assistant'. content 와 둘 중 하나는 필수, 동시 지정 시 messages 우선. 멀티턴 대화는 응답의 compacted_messages 를 다음 턴에 그대로 전송 */
	messages?: string;
	/** 단발 입력 — 사용자 메시지 한 건만 보내는 간편 형태. messages 와 둘 중 하나는 필수 */
	content?: string;
	/** system 프롬프트 (역할·페르소나·정책·배경지식). 미지정 시 기본 한국어 어시스턴트 프롬프트가 적용됩니다 */
	system?: string;
	/** 히스토리 압축 옵션 { strategy: 'none'(기본) | 'sliding_window' | 'relevance', window_pairs: 유지할 user/assistant 페어 수 (기본 10, 최소 1) }. relevance 는 최근 대화와 함께 최신 질문에 필요한 이전 대화를 골라 남긴다. 긴 대화의 input 토큰 누적 방지 */
	compact?: string;
	/** 출력 다양성 0.0~2.0. 낮을수록 재현성, 높을수록 창의성 (미지정 시 모델 기본값) */
	temperature?: number;
	/** 응답 최대 토큰. 미지정 시 모델 컨텍스트 기반 안전 상한으로 자동 설정, 명시한 값은 클램프 없이 그대로 적용 */
	max_tokens?: number;
	/** 응답 속도/추론 깊이 — 'fast'(얕게, 빠름) | 'medium' | 'slow'(깊게, 느림). 한글 '빠름'|'중간'|'느림' 허용. 추론 특화 모델에서 효과가 큽니다 */
	speed?: string;
}
/** LLM 채팅 호출 */
export function chat(input: ChatInput, options?: ApickOptions): Promise<ApickResponse>;

export interface ListModelsInput {
	/** 모델 계열 필터 (deepseek, qwen, glm, google, nvidia, llama, mistral, gpt-oss, moonshot, seed, mimo, phi) */
	family?: string;
	/** 특수 태그 필터 — 'reasoning'(추론 특화) | 'coder'(코딩 특화) */
	tag?: string;
	/** 추천 용도 필터 — 'general' | 'reasoning' | 'coding' | 'multimodal' | 'economy' */
	use_case?: string;
	/** 멀티모달(이미지 이해) 지원 여부 필터 (true/false) */
	multimodal?: boolean;
}
/** LLM 모델 목록·가격·컨텍스트 조회 */
export function listModels(input: ListModelsInput, options?: ApickOptions): Promise<ApickResponse>;

export interface ApickClient {
	chat(input: ChatInput, options?: ApickOptions): Promise<ApickResponse>;
	listModels(input: ListModelsInput, options?: ApickOptions): Promise<ApickResponse>;
}
export function createClient(defaults?: ApickOptions): ApickClient;
declare const main: typeof chat;
export default main;
