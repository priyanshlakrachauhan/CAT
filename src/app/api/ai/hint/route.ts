import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { question } = await request.json()

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question text is required' }, { status: 400 })
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        hint: 'Think about the core concept behind this question and break it into smaller steps. Identify what is given and what is asked.',
      })
    }

    const { default: OpenAI } = await import('openai')
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful tutor for CAT (Common Admission Test) exam preparation.
When given a question, provide a helpful hint that guides the student toward the answer
WITHOUT revealing the answer directly. The hint should:
- Point to the relevant concept or formula
- Suggest a strategy or approach
- Be 1-3 sentences maximum
- Not solve the problem or give the final answer`,
        },
        {
          role: 'user',
          content: `Give me a hint for this CAT exam question (do NOT reveal the answer): ${question}`,
        },
      ],
      max_tokens: 150,
      temperature: 0.7,
    })

    const hint = completion.choices[0]?.message?.content?.trim()
      ?? 'Consider the fundamental principles related to this topic and work step by step.'

    return NextResponse.json({ hint })
  } catch (error) {
    console.error('AI hint error:', error)
    return NextResponse.json({
      hint: 'Break down the problem into smaller parts and identify the key formula or concept needed.',
    })
  }
}
