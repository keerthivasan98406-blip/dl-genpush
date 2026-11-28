// Map language name keywords -> file extension
export const LANGUAGE_EXTENSIONS = {
  python:     'py',
  java:       'java',
  'c ':       'c',
  'c(':       'c',
  'c++':      'cpp',
  'c#':       'cs',
  javascript: 'js',
  typescript: 'ts',
  php:        'php',
  go:         'go',
  ruby:       'rb',
  kotlin:     'kt',
  rust:       'rs',
  html:       'html',
  css:        'css',
  swift:      'swift',
  scala:      'scala',
  r:          'r',
  perl:       'pl',
  lua:        'lua',
  bash:       'sh',
  shell:      'sh',
}

// Map extension -> Monaco language ID
export const EXT_TO_MONACO = {
  py:   'python',
  java: 'java',
  c:    'c',
  cpp:  'cpp',
  cs:   'csharp',
  js:   'javascript',
  ts:   'typescript',
  php:  'php',
  go:   'go',
  rb:   'ruby',
  kt:   'kotlin',
  rs:   'rust',
  html: 'html',
  css:  'css',
  swift:'swift',
  scala:'scala',
  r:    'r',
  pl:   'perl',
  lua:  'lua',
  sh:   'shell',
}

export function getExtensionForLanguage(languageName) {
  if (!languageName) return 'txt'
  const lower = languageName.toLowerCase()
  for (const [key, ext] of Object.entries(LANGUAGE_EXTENSIONS)) {
    if (lower.includes(key)) return ext
  }
  return 'txt'
}

export function getMonacoLanguage(languageName) {
  if (!languageName) return 'plaintext'
  const lower = languageName.toLowerCase()
  if (lower.includes('python'))     return 'python'
  if (lower.includes('java') && !lower.includes('javascript')) return 'java'
  if (lower.includes('javascript')) return 'javascript'
  if (lower.includes('typescript')) return 'typescript'
  if (lower.includes('c++') || lower.includes('cpp')) return 'cpp'
  if (lower.includes('c#') || lower.includes('c sharp') || lower.includes('csharp')) return 'csharp'
  if (lower.includes('c ') || lower.match(/\bc\b/)) return 'c'
  if (lower.includes('php'))    return 'php'
  if (lower.includes('go'))     return 'go'
  if (lower.includes('ruby'))   return 'ruby'
  if (lower.includes('kotlin')) return 'kotlin'
  if (lower.includes('rust'))   return 'rust'
  if (lower.includes('html'))   return 'html'
  if (lower.includes('css'))    return 'css'
  if (lower.includes('swift'))  return 'swift'
  if (lower.includes('scala'))  return 'scala'
  if (lower.includes('bash') || lower.includes('shell')) return 'shell'
  return 'plaintext'
}

export function getExtensionFromFilename(filename) {
  if (!filename) return ''
  const parts = filename.split('.')
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ''
}

export function getMonacoLanguageFromExtension(ext) {
  return EXT_TO_MONACO[ext.toLowerCase()] || 'plaintext'
}

export function getDefaultFilename(languageName) {
  const ext   = getExtensionForLanguage(languageName)
  const lower = (languageName || '').toLowerCase()
  if (lower.includes('java') && !lower.includes('javascript')) return 'Main.java'
  return 'main.' + ext
}

// ---------------------------------------------------------------------------
// Starter templates — stored as plain strings (no template literals) to avoid
// escaping collisions with backticks inside code snippets.
// ---------------------------------------------------------------------------

const T = {}

T.python = [
  '# Python 3  -  standard library only (no numpy/pandas in sandbox)',
  '# To use input(): type something in the Input panel, then click Run.',
  '',
  'def main():',
  '    # Safe input: falls back to default when Input panel is empty',
  '    try:',
  '        name = input("Enter your name: ")',
  '    except EOFError:',
  '        name = "World"',
  '',
  '    print("Hello, " + name + "!")',
  '',
  '    numbers = [1, 2, 3, 4, 5]',
  '    total = sum(numbers)',
  '    print("Sum of", numbers, "=", total)',
  '',
  'if __name__ == "__main__":',
  '    main()',
  '',
].join('\n')

T.java = [
  'import java.util.Scanner;',
  '',
  'public class Main {',
  '    public static void main(String[] args) {',
  '        Scanner sc = new Scanner(System.in);',
  '        // hasNextLine() check prevents crash when Input panel is empty',
  '        String name = sc.hasNextLine() ? sc.nextLine().trim() : "";',
  '        if (name.isEmpty()) name = "World";',
  '        System.out.println("Hello, " + name + "!");',
  '',
  '        int n = 5;',
  '        long fact = 1;',
  '        for (int i = 2; i <= n; i++) fact *= i;',
  '        System.out.println(n + "! = " + fact);',
  '    }',
  '}',
  '',
].join('\n')

T.c = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'int main() {',
  '    char name[100] = "World";',
  '    /* fgets returns NULL when Input panel is empty - default is used */',
  '    if (fgets(name, sizeof(name), stdin)) {',
  '        name[strcspn(name, "\\n")] = 0;',
  '        if (strlen(name) == 0) strcpy(name, "World");',
  '    }',
  '    printf("Hello, %s!\\n", name);',
  '',
  '    int sum = 0;',
  '    for (int i = 1; i <= 10; i++) sum += i;',
  '    printf("Sum 1..10 = %d\\n", sum);',
  '    return 0;',
  '}',
  '',
].join('\n')

T.cpp = [
  '#include <iostream>',
  '#include <vector>',
  '#include <numeric>',
  'using namespace std;',
  '',
  'int main() {',
  '    string name;',
  '    // getline returns false when Input panel is empty',
  '    if (!getline(cin, name) || name.empty()) name = "World";',
  '    cout << "Hello, " << name << "!" << endl;',
  '',
  '    vector<int> nums = {1, 2, 3, 4, 5};',
  '    int total = accumulate(nums.begin(), nums.end(), 0);',
  '    cout << "Sum = " << total << endl;',
  '    return 0;',
  '}',
  '',
].join('\n')

T.javascript = [
  '// JavaScript (Node.js)  -  use Input panel for stdin',
  '',
  'const lines = [];',
  "process.stdin.on('data', d => lines.push(...d.toString().split('\\n')));",
  "process.stdin.on('end', () => {",
  "    const name = (lines[0] || '').trim() || 'World';",
  "    console.log('Hello, ' + name + '!');",
  '',
  '    const nums = [1, 2, 3, 4, 5];',
  '    const sum  = nums.reduce((a, b) => a + b, 0);',
  "    console.log('Sum = ' + sum);",
  '});',
  '',
].join('\n')

T.typescript = [
  '// TypeScript  -  use Input panel for stdin',
  '',
  'const lines: string[] = [];',
  "process.stdin.on('data', (d: Buffer) => lines.push(...d.toString().split('\\n')));",
  "process.stdin.on('end', () => {",
  "    const name: string = (lines[0] || '').trim() || 'World';",
  "    console.log('Hello, ' + name + '!');",
  '',
  '    const nums: number[] = [1, 2, 3, 4, 5];',
  '    const sum: number = nums.reduce((a, b) => a + b, 0);',
  "    console.log('Sum = ' + sum);",
  '});',
  '',
].join('\n')

T.csharp = [
  'using System;',
  'using System.Linq;',
  '',
  'class Program {',
  '    static void Main(string[] args) {',
  '        Console.Write("Enter your name: ");',
  '        string name = Console.ReadLine() ?? "World";',
  '        Console.WriteLine("Hello, " + name + "!");',
  '',
  '        int[] nums = { 1, 2, 3, 4, 5 };',
  '        Console.WriteLine("Sum = " + nums.Sum());',
  '    }',
  '}',
  '',
].join('\n')

T.php = [
  '<?php',
  '// Use Input panel for stdin',
  '',
  '$name = trim(fgets(STDIN));',
  "if (empty($name)) $name = 'World';",
  'echo "Hello, $name!\\n";',
  '',
  '$nums = [1, 2, 3, 4, 5];',
  'echo "Sum = " . array_sum($nums) . "\\n";',
  '?>',
  '',
].join('\n')

T.go = [
  'package main',
  '',
  'import (',
  '    "bufio"',
  '    "fmt"',
  '    "os"',
  '    "strings"',
  ')',
  '',
  'func main() {',
  '    reader := bufio.NewReader(os.Stdin)',
  '    // ReadString returns err on empty input - default used',
  "    name, _ := reader.ReadString('\\n')",
  '    name = strings.TrimSpace(name)',
  '    if name == "" {',
  '        name = "World"',
  '    }',
  '    fmt.Printf("Hello, %s!\\n", name)',
  '',
  '    nums := []int{1, 2, 3, 4, 5}',
  '    sum := 0',
  '    for _, n := range nums {',
  '        sum += n',
  '    }',
  '    fmt.Printf("Sum = %d\\n", sum)',
  '}',
  '',
].join('\n')

T.ruby = [
  '# Ruby  -  use Input panel for stdin',
  '',
  '# gets returns nil when Input panel is empty',
  'name = gets',
  "name = (name ? name.chomp : '')",
  "name = 'World' if name.empty?",
  'puts "Hello, #{name}!"',
  '',
  'nums = [1, 2, 3, 4, 5]',
  'puts "Sum = #{nums.sum}"',
  '',
].join('\n')

T.kotlin = [
  'import java.util.Scanner',
  '',
  'fun main() {',
  '    val sc = Scanner(System.`in`)',
  '    print("Enter your name: ")',
  '    val name = if (sc.hasNextLine()) sc.nextLine().trim() else "World"',
  '    val display = if (name.isEmpty()) "World" else name',
  '    println("Hello, $display!")',
  '',
  '    val nums = listOf(1, 2, 3, 4, 5)',
  '    println("Sum = ${nums.sum()}")',
  '}',
  '',
].join('\n')

T.rust = [
  'use std::io::{self, BufRead};',
  '',
  'fn main() {',
  '    let stdin = io::stdin();',
  '    let mut iter = stdin.lock().lines();',
  '',
  '    // next() returns None when Input panel is empty',
  '    let raw = iter.next()',
  '        .and_then(|l| l.ok())',
  '        .unwrap_or_default();',
  '    let name = if raw.trim().is_empty() { "World" } else { raw.trim() };',
  '    println!("Hello, {}!", name);',
  '',
  '    let nums = vec![1, 2, 3, 4, 5];',
  '    let sum: i32 = nums.iter().sum();',
  '    println!("Sum = {}", sum);',
  '}',
  '',
].join('\n')

T.default = '// Write your code here\n'

export const STARTER_TEMPLATES = T

export function getStarterTemplate(languageName) {
  if (!languageName) return T.default
  const mono = getMonacoLanguage(languageName)
  return T[mono] || T.default
}
