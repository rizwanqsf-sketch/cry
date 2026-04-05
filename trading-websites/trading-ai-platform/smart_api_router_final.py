    print(f"  DeepSeek: {stats['cost_estimate']['deepseek_tokens']}")
    print(f"  OpenAI: {stats['cost_estimate']['openai_tokens']}")
    
    if stats['recommendations']:
        print(f"\n💡 Recommendations:")
        for rec in stats['recommendations']:
            print(f"  • {rec}")
    
    # Save state
    router.save_state('router_state.json')
    
    print("\n✅ Smart router test completed!")


if __name__ == "__main__":
    main()