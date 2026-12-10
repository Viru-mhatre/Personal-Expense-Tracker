package com.settribe.personal_expense_tracker.repository;

import com.settribe.personal_expense_tracker.dto.TransactionResponse;
import com.settribe.personal_expense_tracker.entity.Transaction;
import com.settribe.personal_expense_tracker.entity.TransactionType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    // Fetch DTO projection directly to skip full entity hydration & dirty-checking overhead
    @Query("""
        SELECT new com.settribe.personal_expense_tracker.dto.TransactionResponse(
            t.id, t.type, t.category, t.amount, t.description, t.transactionDate
        )
        FROM Transaction t
        WHERE t.user.id = :userId
        AND (:type IS NULL OR t.type = :type)
        AND (:category IS NULL OR t.category = :category)
        AND (:startDate IS NULL OR t.transactionDate >= :startDate)
        AND (:endDate IS NULL OR t.transactionDate <= :endDate)
        ORDER BY t.transactionDate DESC, t.id DESC
    """)
    List<TransactionResponse> findFilteredTransactions(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // Aggregate both INCOME and EXPENSE totals in a single DB query
    @Query("""
        SELECT t.type, COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.user.id = :userId
        GROUP BY t.type
    """)
    List<Object[]> sumAmountsGroupedByType(@Param("userId") Long userId);

    // Single-statement delete scoped to user without prior SELECT
    @Modifying
    @Query("DELETE FROM Transaction t WHERE t.id = :id AND t.user.id = :userId")
    int deleteByIdAndUserId(
            @Param("id") Long id,
            @Param("userId") Long userId
    );

    // Find transaction belonging to a particular user
    Optional<Transaction> findByIdAndUser_Id(
            Long id,
            Long userId
    );
}
